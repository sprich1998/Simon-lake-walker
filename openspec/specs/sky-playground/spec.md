# sky-playground Specification

## Purpose

Gives a visitor one full-viewport place to walk a single dark figure across a flat ground under an open sky.

## Requirements

### Requirement: Play route
The site SHALL serve a public playground at `/play`. The readable home, work index, and case studies SHALL remain at `/`, `/work`, and `/work/[slug]`.

#### Scenario: Playground opens
- **WHEN** a visitor opens `/play`
- **THEN** the playground is shown

#### Scenario: Readable pages stay
- **WHEN** a visitor opens `/`, `/work`, or a case study
- **THEN** that page still shows its existing readable content, and the playground does not replace it

### Requirement: Entry and exit
Pages that show the site header SHALL include a "Play" link to `/play`. The playground SHALL offer a control that returns the visitor to `/`.

#### Scenario: Header link
- **WHEN** a visitor views the home page
- **THEN** the header includes a link labeled Play whose destination is `/play`

#### Scenario: Return home
- **WHEN** a visitor uses the playground's return control
- **THEN** the site navigates to `/`

### Requirement: Full-viewport scene
The playground SHALL fill the browser viewport with the scene. It MUST NOT show the site header or the centered text column used by the readable pages.

#### Scenario: Scene fills the window
- **WHEN** a visitor opens `/play`
- **THEN** the scene occupies the viewport and the site header is absent

### Requirement: Ground and figure
The playground SHALL show one flat ground under an open sky, and exactly one figure standing on that ground. The figure SHALL read as black, with a distinct head and a short cape. The figure MUST be an original simple form made for this scene.

#### Scenario: Starting view
- **WHEN** a visitor opens `/play` before pressing a movement key
- **THEN** one black figure with a head and a short cape stands on a flat ground beneath an open sky

#### Scenario: No extra figures
- **WHEN** a visitor looks around the starting scene
- **THEN** no second figure is present

### Requirement: Camera-relative walking
While the playground is open and no text input is focused, W, A, S, and D SHALL move the figure relative to the camera: W away from the camera, S toward the camera, A to the camera's left, and D to the camera's right. The figure SHALL stay on the ground. Releasing a key SHALL stop the movement that key caused. The figure MUST NOT jump or fly.

#### Scenario: Walk forward
- **WHEN** the visitor holds W
- **THEN** the figure walks away from the camera along the ground

#### Scenario: Strafe and back
- **WHEN** the visitor holds A, and separately when the visitor holds S
- **THEN** A moves the figure to the camera's left and S moves the figure toward the camera, both along the ground

#### Scenario: Diagonal
- **WHEN** the visitor holds W and D together
- **THEN** the figure walks diagonally forward and to the camera's right

#### Scenario: Keep a held heading
- **WHEN** the visitor changes the held movement keys
- **THEN** the walker takes its heading from the current camera view and keeps that ground direction until the combination changes, while the camera settles behind it

#### Scenario: Release stops movement
- **WHEN** the visitor releases every movement key
- **THEN** the figure stops walking and remains on the ground

#### Scenario: No jump
- **WHEN** the visitor presses Space
- **THEN** the figure does not leave the ground

### Requirement: Facing and camera
The camera SHALL stay behind the figure and look toward it. While the figure is walking, it SHALL turn to face its direction of travel.

#### Scenario: Follow camera
- **WHEN** the figure walks
- **THEN** the camera remains behind the figure and keeps the figure in view

#### Scenario: Turn toward travel
- **WHEN** the figure walks to the camera's right
- **THEN** the figure turns to face that direction of travel
