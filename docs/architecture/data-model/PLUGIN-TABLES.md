# Plugin tables reference — eventify-me (WordPress)

Source: [`eslinko/eventify-me`](https://github.com/eslinko/eventify-me/tree/dev), branch `dev`, commit `23a3e56` (2024-10-28).
Written by hand from the plugin code (table DDL in `includes/class-eventify-me-activator.php`, entities in `includes/entities/`, admin and public handlers). The plugin was not run; nothing here comes from a live database.
Scope: how an **event**, its **time sessions**, the **booking settings** and the **booked sessions** are organised. Event content fields are listed only by name.

Legend: **PK** primary key. The plugin declares **no foreign keys and no indexes** besides primary keys (MySQL, `CREATE TABLE IF NOT EXISTS`), so every relation below is *logical* — kept by PHP code only. `{prefix}` is the WordPress table prefix (`wp_` by default).

## Overview

```mermaid
erDiagram
  wp_posts ||..o{ wp_postmeta : "post_id (event fields)"
  wp_posts ||..o{ eventify_me_event_session : "event_id"
  wp_posts ||..o{ eventify_me_booking_order : "event_id"
  eventify_me_event_session ||..o{ eventify_me_event_session_booking : "event_session_id"
  eventify_me_booking_order ||..o{ eventify_me_event_session_booking : "booking_order_id"
  wp_users ||..o{ wp_postmeta : "event_managers_id (array of user ids)"
  wp_options ||..o{ eventify_me_booking_order : "global booking and e-mail settings"

  wp_posts {
    bigint ID PK
    varchar post_type "eventify-me-events"
    varchar post_status "publish | draft | …"
    text post_title
    longtext post_content
  }
  wp_postmeta {
    bigint meta_id PK
    bigint post_id
    varchar meta_key "event_*"
    longtext meta_value
  }
  eventify_me_event_session {
    int id PK
    int event_id
    text date
    text time_start
    text time_end
    enum is_booking_enabled "yes | no"
    datetime date_added
  }
  eventify_me_booking_order {
    int id PK
    text order_identifier "XXX-XXX-XXX"
    int event_id
    enum status "initiated | tickets | contact_details | confirmed"
    text user_first_name
    text user_last_name
    text user_email
    text user_phone
    text user_comments
    datetime confirmed_on
    datetime date_added
  }
  eventify_me_event_session_booking {
    int id PK
    int event_session_id
    int booking_order_id
    text date "copy of session"
    text time_start "copy of session"
    text time_end "copy of session"
    datetime date_added
  }
  wp_users {
    bigint ID PK
  }
  wp_options {
    varchar option_name "eventify_me_*_settings"
    longtext option_value "serialized array"
  }
```

All lines are dotted: no relation is enforced by the database.

## How it fits together

1. **Event** = a WordPress post of type `eventify-me-events`. Content lives in post meta and two taxonomies; who manages it is a post meta array of WP user ids.
2. **Session** = one concrete time slot of an event: a date, a start and an end time, and a per-session switch `is_booking_enabled`. There are no recurrence rules: the organiser adds every session by hand in the "When" metabox (date picker + two time pickers + switch). Sessions are saved together with the post (`save_post`) as a JSON list — new ones inserted, existing ones updated by id; removal is a separate AJAX call that deletes the row.
3. **Booking settings** are spread over three levels:
   - per session: `is_booking_enabled` (sessions with `no` are hidden in the booking form);
   - per event: publishing status (only `publish` events can be booked) and the managers who get booking e-mails;
   - global: `wp_options` — what happens after a confirmed booking (redirect) and e-mail texts for client and managers.
   There is **no capacity, no price per ticket and no booking window** anywhere: the price is free rich text in post meta, and the ticket counter in the form has no upper limit.
4. **Booking order** = one booking of one event by one visitor (no WP account needed). It is created at the first step of the public form and moves through the funnel `initiated → tickets → contact_details → confirmed`; contact details are stored on the order.
5. **Booked session** = one row per **ticket**: choosing 3 tickets for a session writes 3 rows linking the order and the session. Each row copies the session's date and times at booking time, so the booking keeps its time even if the session is later edited or deleted. Changing the ticket count for a session deletes that session's rows in the order and writes them again.
6. **Confirmation** (`status = confirmed`) stamps `confirmed_on`, sends e-mails to the client and to the event managers, and adds the e-mail to Mailchimp.

```mermaid
flowchart LR
  E["Event<br/>wp_posts (eventify-me-events)<br/>+ wp_postmeta"] -->|1:n| S["Session<br/>event_session<br/>date, start, end,<br/>is_booking_enabled"]
  E -->|1:n| O["Booking order<br/>booking_order<br/>funnel status, contact"]
  O -->|1:n, one row per ticket| B["Booked session<br/>event_session_booking<br/>copy of date and times"]
  S -->|1:n| B
  G["Global settings<br/>wp_options"] -.-> O
```

## Event (WordPress core storage)

### `{prefix}posts` — rows with `post_type = 'eventify-me-events'`

| Column | Type | Null | Default | Key / relation |
|---|---|---|---|---|
| `ID` | bigint unsigned | | auto | PK; referenced by `event_session.event_id`, `booking_order.event_id`, `postmeta.post_id` |
| `post_type` | varchar(20) | | | `eventify-me-events` (public, supports title and editor) |
| `post_status` | varchar(20) | | | only `publish` events are listed and bookable; duplicates are created as `draft` |
| `post_title`, `post_content` | text | | | event title and description |

Taxonomies attached via `{prefix}term_relationships`: `event_formats` (hierarchical, default terms created by the plugin) and `event_thematics` (hierarchical).

### `{prefix}postmeta` — event fields (`post_id` = event)

| Meta key | Value | Role |
|---|---|---|
| `event_managers_id` | array of WP user ids | who manages the event and receives booking e-mails |
| `event_price`, `event_is_free` | rich text (HTML), flag | price is a free description, not a number |
| `event_address`, `event_location_place_title`, `event_location_comments` | text | where |
| `event_age_category`, `event_children_allowed`, `event_language` | array / flag / array | for whom |
| `event_cover_single_page`, `event_cover_card`, `event_photos` | media ids | images |

Sessions are **not** post meta: the old `event_sessions` meta key appears only in commented-out code.

## Sessions

### `{prefix}eventify_me_event_session`

| Column | Type | Null | Default | Key / relation |
|---|---|---|---|---|
| `id` | int | | auto_increment | PK |
| `event_id` | int | | | *logical* → `posts.ID` (event) |
| `date` | text | | | date as entered in the admin date picker (text, not a DATE column) |
| `time_start` | text | | | `HH:MM` |
| `time_end` | text | | | `HH:MM` |
| `is_booking_enabled` | enum('yes','no') | yes | | per-session booking switch |
| `date_added` | datetime | | | |

No primary key besides `id`, no unique key, no index on `event_id`. Deleting a session does not touch its booked rows.

## Booking

### `{prefix}eventify_me_booking_order`

| Column | Type | Null | Default | Key / relation |
|---|---|---|---|---|
| `id` | int | | auto_increment | PK |
| `order_identifier` | text | | | public code `XXX-XXX-XXX`, uniqueness checked in PHP before insert (no unique key) |
| `event_id` | int | | | *logical* → `posts.ID`; one order = one event |
| `status` | enum('initiated','tickets','contact_details','confirmed') | | | position in the booking form funnel; no cancelled state |
| `user_first_name`, `user_last_name` | text | | | added later by `ALTER TABLE` on activation |
| `user_email`, `user_phone`, `user_comments` | text | | | contact of the visitor; no link to a WP user |
| `confirmed_on` | datetime | yes | | set when status becomes `confirmed` |
| `date_added` | datetime | | | |

Deleting an order (admin list, single or bulk) deletes only this row; its `event_session_booking` rows remain.

### `{prefix}eventify_me_event_session_booking`

| Column | Type | Null | Default | Key / relation |
|---|---|---|---|---|
| `id` | int | | auto_increment | PK; one row = one ticket |
| `event_session_id` | int | | | *logical* → `event_session.id` |
| `booking_order_id` | int | | | *logical* → `booking_order.id` |
| `date` | text | | | snapshot of `event_session.date` at booking time |
| `time_start` | text | | | snapshot of `event_session.time_start` |
| `time_end` | text | | | snapshot of `event_session.time_end` |
| `date_added` | datetime | | | |

No unique key on (`booking_order_id`, `event_session_id`) by design: the number of rows for a pair is the ticket count.

## Global settings

### `{prefix}options`

| Option name | Value | Role |
|---|---|---|
| `eventify_me_booking_settings` | serialized array | `after_booking_confirmed_redirect` (default `redirect_to_event_page`) |
| `eventify_me_email_settings` | serialized array | sender name and address; subject and text of the client e-mail and of the managers' e-mail |
| `eventify_me_visual_settings`, `eventify_me_visual_settings_preview` | serialized array | look of lists, event page and booking form |

Roles: activation creates the WP role `eventify_me_manager` with capabilities on `eventify_me_events` posts and grants the same capabilities to `administrator`.
