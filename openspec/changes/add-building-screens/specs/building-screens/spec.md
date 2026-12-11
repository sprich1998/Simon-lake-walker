# Spec Delta

## Purpose

Gives each village building its own full-viewport screen, with the painting behind the entry and a way back to the map.

## ADDED Requirements

### Requirement: Full-viewport building screen
Opening About me, Career, Creation, or Post Office SHALL show that building as one screen that fills the viewport. The address MUST stay `/`.

#### Scenario: About me fills the window
- **WHEN** a visitor opens About me from the village
- **THEN** a screen titled About me fills the viewport and the address stays `/`

#### Scenario: The other buildings fill the window
- **WHEN** a visitor opens Career, and separately when a visitor opens Creation or Post Office
- **THEN** each opens as its own full-viewport screen titled Career, Creation, or Post Office, and the address stays `/`

### Requirement: Fixed painted background
The building screen SHALL show the village painting as a fixed background that fills the viewport and is framed on the building that was opened. The painting MUST NOT move when the entry scrolls.

#### Scenario: About me frames the balcony bedroom
- **WHEN** a visitor opens About me
- **THEN** the background is the village painting framed on the balcony bedroom

#### Scenario: Each building keeps its own frame
- **WHEN** a visitor opens Career, and separately when a visitor opens Creation or Post Office
- **THEN** the same village painting is framed on the observatory, the workshop, or the mailroom

#### Scenario: The painting stays put
- **WHEN** a visitor scrolls a building entry
- **THEN** the painting does not move

### Requirement: Entry container
The building screen SHALL show that building's existing caption, title, and entry in a container over the painting.

#### Scenario: About me keeps its entry
- **WHEN** a visitor opens About me
- **THEN** the container shows the caption "The balcony bedroom", the title About me, and the existing name, role, and introduction

#### Scenario: Career keeps its entry
- **WHEN** a visitor opens Career
- **THEN** the container shows the caption "The observatory", the title Career, and the experience and selected projects that entry already shows

#### Scenario: Creation keeps its entry
- **WHEN** a visitor opens Creation
- **THEN** the container shows the caption "The workshop", the title Creation, and the headings "The sky playground" and "The music workshop"

#### Scenario: Post Office keeps its entry
- **WHEN** a visitor opens Post Office
- **THEN** the container shows the caption "The village mailroom", the title Post Office, and the text "Get in touch with Simon."

### Requirement: Painted margin
A margin of the village painting SHALL remain visible around the content container.

#### Scenario: The painting frames the container
- **WHEN** a building screen is open
- **THEN** the painting is visible around the content container

### Requirement: Independent scroll
When the entry is taller than the content container, the container SHALL scroll on its own.

#### Scenario: Career scrolls inside the container
- **WHEN** the Career entry is taller than the container and the visitor scrolls it
- **THEN** the entry moves inside the container

### Requirement: Back control
The building screen SHALL show a control labeled Back at the top left, over the painting. Using Back SHALL close the screen and show the village. Pressing Escape SHALL do the same.

#### Scenario: Back returns to the village
- **WHEN** a visitor uses Back
- **THEN** the building screen closes and the village is shown

#### Scenario: Escape returns to the village
- **WHEN** a visitor presses Escape while a building screen is open
- **THEN** the building screen closes and the village is shown

### Requirement: Painting is not a dismiss target
A click or tap on the painting outside the content container MUST NOT close the building screen.

#### Scenario: Click the painting
- **WHEN** a building screen is open and the visitor clicks the painting outside the content container
- **THEN** the building screen stays open

### Requirement: Guide and settings stay a card
The field guide and world settings SHALL keep opening as the small card on the village. A click outside that card SHALL still dismiss it.

#### Scenario: Field guide stays a card
- **WHEN** a visitor opens the field guide
- **THEN** it appears as the small card, and a click outside that card closes it

#### Scenario: World settings stay a card
- **WHEN** a visitor opens world settings
- **THEN** it appears as the small card, and a click outside that card closes it

### Requirement: Blog and playground still leave the map
Opening the blog SHALL navigate to `/blog`. Opening the 3D playground SHALL navigate to `/play`.

#### Scenario: Blog leaves the map
- **WHEN** a visitor opens the blog from the village
- **THEN** the site navigates to `/blog`

#### Scenario: Playground leaves the map
- **WHEN** a visitor opens the 3D playground from the village
- **THEN** the site navigates to `/play`
