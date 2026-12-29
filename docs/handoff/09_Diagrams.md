# Diagrams

Source diagrams are also supplied as editable Mermaid files. These describe the proposed implementation, not running services.

## 01 Daily Sequence

```mermaid
sequenceDiagram
    actor Z as Zain
    participant U as Website
    participant E as Learning engine
    participant L as Local outbox
    participant D as Firestore
    Z->>U: Open Today and sign in
    U->>D: Read confirmed progress
    D-->>U: Current state and due facets
    U->>E: Build session within active batch
    E-->>U: Review and learning questions
    Z->>U: Answer question
    U->>E: Evaluate answer and assistance
    E-->>U: Feedback, explanation and source
    U->>L: Persist attempt with unique ID
    alt Online
        L->>D: Transaction, deduplicate and reduce state
        D-->>U: Confirmed evidence and revision
    else Offline
        L-->>U: Pending sync, no advancement
    end
    Z->>U: Request next batch
    U->>D: Validate current gate transaction
    alt Every required check passed and no older due reviews
        D-->>U: Record next batch opened
    else Any blocker remains
        D-->>U: Exact words, facets or delay blocking gate
    end
    U->>E: Build bedtime selection from results
    E-->>U: Priority set with selection reasons
```

## 02 Facet State

```mermaid
stateDiagram-v2
    [*] --> NotStarted
    NotStarted --> Learning: Entry introduced
    Learning --> AwaitingDelay: First unassisted pass
    Learning --> NeedsPractice: Wrong or revealed
    NeedsPractice --> AwaitingDelay: New first unassisted pass
    AwaitingDelay --> AwaitingDelay: Correct but delay not eligible
    AwaitingDelay --> NeedsPractice: Wrong or revealed
    AwaitingDelay --> Certified: Eligible delayed pass
    Certified --> ReviewDue: Due time reached
    ReviewDue --> Certified: Unassisted review pass
    ReviewDue --> NeedsPractice: Wrong or revealed
```

## 03 Architecture

```mermaid
flowchart TD
    H["Firebase Hosting: versioned app and content"] --> U["Single-tab website"]
    U --> A["Google sign-in through Firebase Auth"]
    U --> E["Pure learning engine"]
    E --> L["IndexedDB outbox"]
    L --> D["Firestore transactions and owner-only rules"]
    D --> U
    C["Reviewed content repository"] --> H
    R["Official sources and licensed references"] --> C
```

## 04 Content Release

```mermaid
flowchart TD
    W["Select headwords and senses"] --> F["Verify facts and write original explanations"]
    F --> P["Record sources and permissions"]
    P --> V["Validate schema and accepted answers"]
    V --> R["German-language reviewer"]
    R --> Q{"Approved?"}
    Q -->|No| F
    Q -->|Yes| M["Versioned content manifest"]
    M --> S["Staging and pilot checks"]
    S --> B{"Release accepted?"}
    B -->|No| F
    B -->|Yes| D["Production content release"]
```