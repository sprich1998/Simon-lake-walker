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
While the figure is grounded and no text input is focused, W, A, S, and D SHALL move the figure relative to the camera: W away from the camera, S toward the camera, A to the camera's left, and D to the camera's right. Releasing a key SHALL stop the movement that key caused.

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

### Requirement: Flight and gliding
Pressing Space on the ground SHALL launch the figure to the flight ceiling of 30 ft above the lake and transition into a forward glide. The traveler SHALL tuck its legs during the jump, open its arms and trail its cloak during flight, bank through turns, and bend its legs on touchdown.

#### Scenario: Steer in flight
- **WHEN** the visitor holds W in flight, including while orbiting the camera
- **THEN** the figure flies toward the camera's current viewing direction, with a shallower descent when looking down. Space and C take priority over the vertical angle
- **WHEN** the visitor holds S while gliding
- **THEN** the figure holds its horizontal position and sinks one foot per second in the Space climb pose until the landing animation begins
- **WHEN** the visitor releases S before touchdown
- **THEN** the figure resumes flight with the remaining controls, or glides forward if none are held
- **WHEN** the visitor holds A or D
- **THEN** the figure turns left or right and the camera starts following after 0.25 seconds unless the visitor is dragging to look
- **WHEN** the visitor flies forward or turns without holding Space, C, or S
- **THEN** the traveler keeps the same raised boots and bent knees as in a hands-off glide

#### Scenario: Climb, glide and land
- **WHEN** the visitor holds Space or C in flight
- **THEN** the flight path curves into a climb or descent, and the legs lift behind the traveler, with bent knees in a climb and straighter legs in a dive
- **WHEN** the figure climbs back to its launch height
- **THEN** its flight path levels off at the ceiling
- **WHEN** the visitor releases the controls
- **THEN** the figure glides forward and gradually loses height, keeping its boots raised behind it with its knees bent as in a climb
- **WHEN** the figure reaches the lake
- **THEN** it lands and resumes ground controls

#### Scenario: Orbit in flight
- **WHEN** the visitor drags the view while airborne
- **THEN** the camera can orbit continuously through 360 degrees horizontally and vertically around the figure

#### Scenario: Height above the lake
- **WHEN** the visitor takes off, flies, or lands
- **THEN** a readout on the right shows the figure's height above the lake in whole feet, from 0 ft at the surface to 30 ft at the ceiling

### Requirement: Facing and camera
The camera SHALL track the figure and look toward it, allowing the visitor to orbit by dragging. While the figure is walking, it SHALL turn to face its direction of travel.

#### Scenario: Follow camera
- **WHEN** the figure walks
- **THEN** the camera remains behind the figure and keeps the figure in view

#### Scenario: Turn toward travel
- **WHEN** the figure walks to the camera's right
- **THEN** the figure turns to face that direction of travel
