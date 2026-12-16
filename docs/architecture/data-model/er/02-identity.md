# ER: Identity and access

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  users {
    integer id PK
    varchar name
    varchar interface_language "not null"
    varchar email
    varchar password
    json languages
    boolean activated "not null"
    varchar remember_token
    timestamp created_at
    timestamp updated_at
    point sign_up_geo
    point last_seen_geo
    inet sign_up_ip
    inet last_seen_ip
  }
  roles {
    integer id PK
    varchar name UK "not null"
    varchar display_name
    varchar description
    timestamp created_at
    timestamp updated_at
  }
  role_user {
    integer user_id PK,FK
    integer role_id PK,FK
  }
  oauth_identities {
    integer id PK
    integer user_id FK "not null"
    varchar provider_user_id "not null"
    varchar provider "not null"
    varchar token "not null"
    timestamp created_at
    timestamp updated_at
  }
  email_confirmations {
    integer id PK
    integer user_id FK
    varchar email "not null"
    char confirmation_code "not null"
    timestamp created_at "not null"
    jsonb data
  }
  password_resets {
    varchar email "not null"
    varchar token "not null"
    timestamp created_at
  }
  gates {
    integer id PK
    timestamp created_at
    timestamp updated_at
  }
  addresses {
    ref id "Geo and places"
  }
  affiche_user {
    ref affiche_id "Media, votes, subscriptions, affiches"
  }
  affiches {
    ref id "Media, votes, subscriptions, affiches"
  }
  clients {
    ref id "Registration: tickets and forms"
  }
  events {
    ref id "Events and schedule"
  }
  filter_subscriptions {
    ref id "Media, votes, subscriptions, affiches"
  }
  forms {
    ref id "Registration: tickets and forms"
  }
  orders {
    ref id "Billing: organiser plans"
  }
  organiser_calendars {
    ref id "Organisers"
  }
  organiser_follower {
    ref organiser_id "Organisers"
  }
  organiser_user {
    ref organiser_id "Organisers"
  }
  organisers {
    ref id "Organisers"
  }
  places {
    ref id "Geo and places"
  }
  tags {
    ref id "Events and schedule"
  }
  tickets {
    ref id "Registration: tickets and forms"
  }
  votes {
    ref id "Media, votes, subscriptions, affiches"
  }
  roles ||--o{ role_user : "role_id"
  users |o--o{ email_confirmations : "user_id"
  users |o--o{ events : "status_changed_by"
  users |o--o{ filter_subscriptions : "created_by"
  users |o--o{ filter_subscriptions : "updated_by"
  users |o--o{ orders : "payed_by"
  users |o--o{ organisers : "status_changed_by"
  users |o--o{ places : "published_by"
  users |o--o{ places : "status_changed_by"
  users |o--o{ tags : "published_by"
  users |o..o{ addresses : "created_by (implicit)"
  users |o..o{ addresses : "updated_by (implicit)"
  users |o..o{ events : "updated_by (implicit)"
  users |o..o{ forms : "created_by (implicit)"
  users |o..o{ forms : "deleted_by (implicit)"
  users |o..o{ forms : "updated_by (implicit)"
  users |o..o{ organisers : "updated_by (implicit)"
  users |o..o{ places : "updated_by (implicit)"
  users ||--o{ affiche_user : "user_id"
  users ||--o{ affiches : "created_by"
  users ||--o{ affiches : "updated_by"
  users ||--o{ clients : "user_id"
  users ||--o{ events : "created_by"
  users ||--o{ oauth_identities : "user_id"
  users ||--o{ organiser_calendars : "created_by"
  users ||--o{ organiser_calendars : "updated_by"
  users ||--o{ organiser_follower : "user_id"
  users ||--o{ organiser_user : "user_id"
  users ||--o{ organisers : "created_by"
  users ||--o{ places : "created_by"
  users ||--o{ role_user : "user_id"
  users ||--o{ tickets : "user_id"
  users ||--o{ votes : "user_id"
```
