# ER: Organisers

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  organisers {
    integer id PK
    varchar name
    varchar slug
    integer created_by FK "not null"
    integer updated_by "not null"
    timestamp created_at
    timestamp updated_at
    text alias UK
    jsonb activity_types
    jsonb languages
    integer cover_media_id
    boolean published "not null"
    review_status status
    char demo_lang
    integer status_changed_by FK
    timestamp status_changed_at
  }
  organisers_lls {
    integer id PK
    char locale UK "not null"
    integer organiser_id FK,UK "not null"
    varchar title
    text description
    tsvector title_lexemes "not null"
    tsvector description_lexemes "not null"
  }
  organiser_user {
    integer organiser_id PK,FK
    integer user_id PK,FK
    boolean chosen "not null"
  }
  organiser_follower {
    integer organiser_id PK,FK
    integer user_id PK,FK
  }
  organiser_tag {
    integer organiser_id PK,FK
    integer tag_id PK,FK
  }
  organiser_media {
    integer organiser_id PK,FK
    integer media_id PK,FK
  }
  contacts {
    integer id PK
    varchar title
    jsonb phones
    jsonb emails
    jsonb languages
    timestamp created_at
    timestamp updated_at
    integer organiser_id FK "not null"
  }
  urls {
    integer id PK
    varchar title
    varchar url "not null"
    integer organiser_id FK "not null"
    url_type type
  }
  video_urls {
    integer id PK
    varchar title
    varchar url "not null"
    integer organiser_id FK "not null"
  }
  payment_options {
    integer id PK
    integer organiser_id FK "not null"
    payment_method payment_method
    varchar url
  }
  payment_options_lls {
    integer id PK
    char locale UK "not null"
    integer payment_option_id FK,UK "not null"
    varchar title
    text details
  }
  location_payment_option {
    integer payment_option_id PK,FK
    integer location_id PK,FK
  }
  holiday_breaks {
    integer id PK
    date from_date "not null"
    date to_date "not null"
    integer organiser_id FK
    timestamp created_at
    timestamp updated_at
  }
  holiday_breaks_lls {
    integer id PK
    char locale UK "not null"
    integer holiday_break_id FK,UK "not null"
    varchar title "not null"
  }
  organiser_calendars {
    uuid id PK
    integer organiser_id FK,UK "not null"
    timestamp created_at
    timestamp updated_at
    integer created_by FK "not null"
    integer updated_by FK "not null"
    boolean enabled "not null"
    timestamp enabled_at
    integer seconds_left
  }
  external_organiser_calendars {
    uuid calendar_id FK "not null"
    integer organiser_id FK "not null"
    varchar external_id PK
    jsonb options
    timestamp created_at
    timestamp updated_at
  }
  affiche_organiser {
    ref affiche_id "Media, votes, subscriptions, affiches"
  }
  clients {
    ref id "Registration: tickets and forms"
  }
  contact_event {
    ref event_id "Events and schedule"
  }
  event_holiday_break {
    ref event_id "Events and schedule"
  }
  event_url {
    ref url_id "Events and schedule"
  }
  events {
    ref id "Events and schedule"
  }
  forms {
    ref id "Registration: tickets and forms"
  }
  locations {
    ref id "Geo and places"
  }
  media {
    ref id "Media, votes, subscriptions, affiches"
  }
  orders {
    ref id "Billing: organiser plans"
  }
  places {
    ref id "Geo and places"
  }
  price_categories {
    ref id "Pricing"
  }
  tags {
    ref id "Events and schedule"
  }
  ticket_configs {
    ref id "Registration: tickets and forms"
  }
  users {
    ref id "Identity and access"
  }
  votes {
    ref id "Media, votes, subscriptions, affiches"
  }
  contacts |o--o{ places : "contact_id"
  contacts ||--o{ contact_event : "contact_id"
  holiday_breaks ||--o{ event_holiday_break : "holiday_break_id"
  holiday_breaks ||--o{ holiday_breaks_lls : "holiday_break_id"
  locations ||--o{ location_payment_option : "location_id"
  media |o..o{ organisers : "cover_media_id (implicit)"
  media ||--o{ organiser_media : "media_id"
  organiser_calendars |o..o{ orders : "product_id (logical)"
  organiser_calendars ||--o{ external_organiser_calendars : "calendar_id"
  organisers |o--o{ holiday_breaks : "organiser_id"
  organisers |o--o{ price_categories : "organiser_id"
  organisers |o..o{ media : "model_id (polymorphic)"
  organisers |o..o{ votes : "voteable_id (polymorphic)"
  organisers ||--o{ affiche_organiser : "organiser_id"
  organisers ||--o{ clients : "organiser_id"
  organisers ||--o{ contacts : "organiser_id"
  organisers ||--o{ events : "organiser_id"
  organisers ||--o{ external_organiser_calendars : "organiser_id"
  organisers ||--o{ forms : "organiser_id"
  organisers ||--o{ locations : "organiser_id"
  organisers ||--o{ organiser_calendars : "organiser_id"
  organisers ||--o{ organiser_follower : "organiser_id"
  organisers ||--o{ organiser_media : "organiser_id"
  organisers ||--o{ organiser_tag : "organiser_id"
  organisers ||--o{ organiser_user : "organiser_id"
  organisers ||--o{ organisers_lls : "organiser_id"
  organisers ||--o{ payment_options : "organiser_id"
  organisers ||--o{ ticket_configs : "organiser_id"
  organisers ||--o{ urls : "organiser_id"
  organisers ||--o{ video_urls : "organiser_id"
  payment_options ||--o{ location_payment_option : "payment_option_id"
  payment_options ||--o{ payment_options_lls : "payment_option_id"
  tags ||--o{ organiser_tag : "tag_id"
  urls ||--o{ event_url : "url_id"
  users |o--o{ organisers : "status_changed_by"
  users |o..o{ organisers : "updated_by (implicit)"
  users ||--o{ organiser_calendars : "created_by"
  users ||--o{ organiser_calendars : "updated_by"
  users ||--o{ organiser_follower : "user_id"
  users ||--o{ organiser_user : "user_id"
  users ||--o{ organisers : "created_by"
```
