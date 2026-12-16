# ER: System

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  migrations {
    integer id PK
    varchar migration "not null"
    integer batch "not null"
  }
```
