# ER: Registration: tickets and forms

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  ticket_configs {
    integer id PK
    integer event_id FK "not null"
    integer location_id FK "not null"
    integer organiser_id FK "not null"
    integer capacity
    date date "not null"
    varchar starts_at
    integer duration
    boolean enabled "not null"
    timestamp created_at
    timestamp updated_at
  }
  tickets {
    integer id PK
    integer ticket_config_id FK "not null"
    integer user_id FK "not null"
    text message
    integer price
    char price_currency
    jsonb form_data
    timestamp created_at
    timestamp updated_at
    price_per price_per
    ticket_status status
    integer client_id FK
    char form_language
  }
  clients {
    integer id PK
    integer organiser_id FK "not null"
    integer user_id FK "not null"
    jsonb form_data
    timestamp created_at
    timestamp updated_at
  }
  forms {
    integer id PK
    integer organiser_id FK "not null"
    integer file_media_id FK
    varchar title "not null"
    timestamp created_at
    timestamp updated_at
    integer created_by "not null"
    integer updated_by "not null"
    integer deleted_by
    jsonb json_schema
    jsonb ui_schema
    jsonb data
    char lang
    text organiser_email_tmpl
    text client_email_tmpl
    timestamp deleted_at
  }
  form_ticket_config {
    integer form_id FK "not null"
    integer ticket_config_id FK "not null"
  }
  currencies {
    ref iso "Pricing"
  }
  event_instances {
    ref id "Events and schedule"
  }
  events {
    ref id "Events and schedule"
  }
  locations {
    ref id "Geo and places"
  }
  media {
    ref id "Media, votes, subscriptions, affiches"
  }
  organisers {
    ref id "Organisers"
  }
  users {
    ref id "Identity and access"
  }
  clients |o--o{ tickets : "client_id"
  currencies |o..o{ tickets : "price_currency (implicit)"
  event_instances |o..o{ ticket_configs : "event_id (logical)"
  events ||--o{ ticket_configs : "event_id"
  forms ||--o{ form_ticket_config : "form_id"
  locations ||--o{ ticket_configs : "location_id"
  media |o--o{ forms : "file_media_id"
  organisers ||--o{ clients : "organiser_id"
  organisers ||--o{ forms : "organiser_id"
  organisers ||--o{ ticket_configs : "organiser_id"
  ticket_configs ||--o{ form_ticket_config : "ticket_config_id"
  ticket_configs ||--o{ tickets : "ticket_config_id"
  users |o..o{ forms : "created_by (implicit)"
  users |o..o{ forms : "deleted_by (implicit)"
  users |o..o{ forms : "updated_by (implicit)"
  users ||--o{ clients : "user_id"
  users ||--o{ tickets : "user_id"
```
