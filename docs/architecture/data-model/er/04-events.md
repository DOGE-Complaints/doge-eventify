# ER: Events and schedule

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  events {
    integer id PK
    integer cover_media_id FK
    date date_from
    date date_to
    double age_from
    double age_to
    boolean is_free_event "not null"
    jsonb age_categories
    jsonb languages
    boolean published "not null"
    boolean approved "not null"
    integer organiser_id FK "not null"
    timestamp created_at
    timestamp updated_at
    integer created_by FK "not null"
    integer updated_by "not null"
    jsonb metadata
    event_audience audience
    adult_presence adult_presence
    scheduling_type scheduling_type
    review_status status
    integer status_changed_by FK
    timestamp status_changed_at
    integer format_id
    varchar slug
  }
  events_lls {
    integer id PK
    char locale UK "not null"
    integer event_id FK,UK "not null"
    varchar title
    text description
    tsvector lexemes
    text pricing_comment
    tsvector title_lexemes "not null"
    tsvector description_lexemes "not null"
  }
  event_instances {
    bigint id PK
    integer event_id FK "not null"
    integer location_id FK
    integer price_group_id FK
    time starts_at
    smallint duration
    date date
    smallint week_day
    smallint week_number
    integer day_part
  }
  event_tag {
    integer event_id PK,FK
    integer tag_id PK,FK
  }
  event_media {
    integer event_id PK,FK
    integer media_id PK,FK
  }
  event_url {
    integer url_id PK,FK
    integer event_id PK,FK
  }
  contact_event {
    integer event_id PK,FK
    integer contact_id PK,FK
  }
  event_holiday_break {
    integer event_id PK,FK
    integer holiday_break_id PK,FK
  }
  calendar {
    date curr_date PK
    integer week_day "not null"
    integer week_number "not null"
  }
  formats {
    integer id PK
    boolean published "not null"
    integer _lft "not null"
    integer _rgt "not null"
    integer parent_id
    event_format enum_format
  }
  formats_lls {
    integer id PK
    char locale UK "not null"
    integer format_id FK,UK "not null"
    varchar title "not null"
    text description
  }
  tags {
    integer id PK
    boolean published "not null"
    integer _lft "not null"
    integer _rgt "not null"
    integer parent_id
    integer published_by FK
    timestamp published_at
  }
  tags_lls {
    integer id PK
    char locale UK "not null"
    integer tag_id FK,UK "not null"
    varchar title "not null"
  }
  contacts {
    ref id "Organisers"
  }
  holiday_breaks {
    ref id "Organisers"
  }
  locations {
    ref id "Geo and places"
  }
  media {
    ref id "Media, votes, subscriptions, affiches"
  }
  organiser_tag {
    ref organiser_id "Organisers"
  }
  organisers {
    ref id "Organisers"
  }
  price_groups {
    ref id "Pricing"
  }
  ticket_configs {
    ref id "Registration: tickets and forms"
  }
  urls {
    ref id "Organisers"
  }
  users {
    ref id "Identity and access"
  }
  votes {
    ref id "Media, votes, subscriptions, affiches"
  }
  calendar |o..o{ event_instances : "date (logical)"
  contacts ||--o{ contact_event : "contact_id"
  event_instances |o..o{ ticket_configs : "event_id (logical)"
  events |o..o{ votes : "voteable_id (polymorphic)"
  events ||--o{ contact_event : "event_id"
  events ||--o{ event_holiday_break : "event_id"
  events ||--o{ event_instances : "event_id"
  events ||--o{ event_media : "event_id"
  events ||--o{ event_tag : "event_id"
  events ||--o{ event_url : "event_id"
  events ||--o{ events_lls : "event_id"
  events ||--o{ ticket_configs : "event_id"
  formats |o..o{ events : "format_id (implicit)"
  formats |o..o{ formats : "parent_id (implicit)"
  formats ||--o{ formats_lls : "format_id"
  holiday_breaks ||--o{ event_holiday_break : "holiday_break_id"
  locations |o--o{ event_instances : "location_id"
  media |o--o{ events : "cover_media_id"
  media ||--o{ event_media : "media_id"
  organisers ||--o{ events : "organiser_id"
  price_groups |o--o{ event_instances : "price_group_id"
  tags |o..o{ tags : "parent_id (implicit)"
  tags ||--o{ event_tag : "tag_id"
  tags ||--o{ organiser_tag : "tag_id"
  tags ||--o{ tags_lls : "tag_id"
  urls ||--o{ event_url : "url_id"
  users |o--o{ events : "status_changed_by"
  users |o--o{ tags : "published_by"
  users |o..o{ events : "updated_by (implicit)"
  users ||--o{ events : "created_by"
```
