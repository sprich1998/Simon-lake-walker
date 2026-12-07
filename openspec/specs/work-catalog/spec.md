# work-catalog Specification

## Purpose

States which case studies the public work list contains, and what the remaining Obsclair case study claims.

## Requirements

### Requirement: Single case study
The work index and the home selected-work list SHALL contain only Obsclair.

#### Scenario: Work index
- **WHEN** a visitor opens the work index
- **THEN** Obsclair is the only project listed

#### Scenario: Home selected work
- **WHEN** a visitor opens the home page
- **THEN** the selected-work list contains only Obsclair

### Requirement: Removed case studies
The site MUST NOT publish Cultivation or TeachMeAny, and MUST NOT serve `/work/cultivation`, `/work/teachmeany`, or `/work/obscur`.

#### Scenario: Old project routes are gone
- **WHEN** a visitor opens `/work/cultivation`, `/work/teachmeany`, or `/work/obscur`
- **THEN** each response is a not-found page

#### Scenario: Removed names stay off the work list
- **WHEN** a visitor opens the work index
- **THEN** the page does not mention Cultivation, TeachMeAny, or Obscur

### Requirement: Obsclair case study
`/work/obsclair` SHALL describe Obsclair as a pre-launch service-booking platform at https://obsclair.com, covering multi-party booking, payment flows, and provider operations. It SHALL keep the existing product scope of admin, backend, background jobs, and an iOS app.

#### Scenario: Case study route
- **WHEN** a visitor opens `/work/obsclair`
- **THEN** the page title is Obsclair and the page links to https://obsclair.com

#### Scenario: Booking scope
- **WHEN** a visitor reads the Obsclair case study
- **THEN** the page describes a pre-launch service-booking platform with multi-party booking, payment flows, and provider operations

#### Scenario: Existing product detail remains
- **WHEN** a visitor reads what was built
- **THEN** the page still names admin, backend, background jobs, and an iOS app
