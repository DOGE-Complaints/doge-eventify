# ER: Media, votes, subscriptions, affiches

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  media {
    integer id PK
    varchar model_type "not null"
    bigint model_id "not null"
    varchar collection_name "not null"
    varchar name "not null"
    varchar file_name "not null"
    varchar mime_type
    varchar disk "not null"
    integer size "not null"
    json manipulations "not null"
    json custom_properties "not null"
    integer order_column
    timestamp created_at
    timestamp updated_at
    jsonb responsive_images
  }
  votes {
    bigint id PK
    integer voteable_id "not null"
    varchar voteable_type "not null"
    integer user_id FK "not null"
    smallint vote "not null"
    timestamp created_at
    timestamp updated_at
  }
  filter_subscriptions {
    integer id PK
    integer created_by FK
    integer updated_by FK
    timestamp created_at
    timestamp updated_at
    jsonb url_params
  }
  affiches {
    integer id PK
    varchar alias UK "not null"
    text filter_string
    jsonb search_config
    timestamp created_at
    timestamp updated_at
    integer created_by FK "not null"
    integer updated_by FK "not null"
  }
  affiche_organiser {
    integer affiche_id PK,FK
    integer organiser_id PK,FK
  }
  affiche_place {
    integer affiche_id PK,FK
    integer place_id PK,FK
  }
  affiche_user {
    integer affiche_id PK,FK
    integer user_id PK,FK
  }
  event_media {
    ref event_id "Events and schedule"
  }
  events {
    ref id "Events and schedule"
  }
  forms {
    ref id "Registration: tickets and forms"
  }
  organiser_media {
    ref organiser_id "Organisers"
  }
  organisers {
    ref id "Organisers"
  }
  places {
    ref id "Geo and places"
  }
  users {
    ref id "Identity and access"
  }
  affiches ||--o{ affiche_organiser : "affiche_id"
  affiches ||--o{ affiche_place : "affiche_id"
  affiches ||--o{ affiche_user : "affiche_id"
  events |o..o{ votes : "voteable_id (polymorphic)"
  media |o--o{ events : "cover_media_id"
  media |o--o{ forms : "file_media_id"
  media |o..o{ organisers : "cover_media_id (implicit)"
  media ||--o{ event_media : "media_id"
  media ||--o{ organiser_media : "media_id"
  organisers |o..o{ media : "model_id (polymorphic)"
  organisers |o..o{ votes : "voteable_id (polymorphic)"
  organisers ||--o{ affiche_organiser : "organiser_id"
  places ||--o{ affiche_place : "place_id"
  users |o--o{ filter_subscriptions : "created_by"
  users |o--o{ filter_subscriptions : "updated_by"
  users ||--o{ affiche_user : "user_id"
  users ||--o{ affiches : "created_by"
  users ||--o{ affiches : "updated_by"
  users ||--o{ votes : "user_id"
```
