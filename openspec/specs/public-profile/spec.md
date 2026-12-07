# public-profile Specification

## Purpose

States who the public home page says Cheuk Hei Li is, how to reach him, and which roles, skills, and education it shows.

## Requirements

### Requirement: Public identity
The home page and the document title SHALL name Cheuk Hei Li, and the home page SHALL describe him as a product engineer in Melbourne.

#### Scenario: Home heading
- **WHEN** a visitor opens the home page
- **THEN** the page heading is Cheuk Hei Li and the role line identifies a product engineer in Melbourne

#### Scenario: Document title
- **WHEN** a visitor opens the home page
- **THEN** the document title uses Cheuk Hei Li and does not use Simon as the site name

### Requirement: Profile copy
The home page SHALL show a short profile of a product engineer who owns products from discovery through production, and that profile MUST NOT describe game development.

#### Scenario: Profile is visible
- **WHEN** a visitor opens the home page
- **THEN** the profile mentions product engineering across discovery and production, including back-end work and web interfaces

#### Scenario: No game wording
- **WHEN** a visitor opens the home page or reads the document description
- **THEN** neither text says that he builds games

### Requirement: Public contact
The home page SHALL link to cheukheili.simon@gmail.com, https://www.linkedin.com/in/cheuk-hei-li-613916192, and https://github.com/sprich1998. The site MUST NOT publish a phone number.

#### Scenario: Contact links
- **WHEN** a visitor opens the home page
- **THEN** email, LinkedIn, and GitHub are available as links to those destinations

#### Scenario: Phone number stays off the site
- **WHEN** a visitor opens any public page
- **THEN** the page does not show a phone number

### Requirement: Experience entries
The home page SHALL list three roles: System Analyst / Full Stack Developer at Oncall Language Services from July 2023 to July 2026, Contract Full Stack Engineer at Mediora from July 2025 to October 2025, and Founder of Obsclair marked pre-launch.

#### Scenario: Oncall dates and place
- **WHEN** a visitor reads the experience list
- **THEN** Oncall Language Services shows the title System Analyst / Full Stack Developer and the range July 2023 to July 2026

#### Scenario: Mediora dates
- **WHEN** a visitor reads the experience list
- **THEN** Mediora shows Contract Full Stack Engineer from July 2025 to October 2025

#### Scenario: Obsclair has no invented employment dates
- **WHEN** a visitor reads the experience list
- **THEN** Obsclair shows Founder and pre-launch, without a start or end month

### Requirement: Quantified outcomes
The Oncall summary SHALL include more than 150 interpreter jobs a day, more than 3,000 interpreters, operational processes about 70 percent faster, and an estimated 2 million dollar annual revenue increase. The Mediora summary SHALL include adoption by two hospitals.

#### Scenario: Oncall outcomes
- **WHEN** a visitor reads the Oncall summary
- **THEN** the summary includes those four quantified outcomes

#### Scenario: Mediora outcome
- **WHEN** a visitor reads the Mediora summary
- **THEN** the summary states that two hospitals adopted the platform

### Requirement: Skills
The home page SHALL list the CV skills: JavaScript, HTML/CSS, React, TypeScript, Next.js, Node.js, Express, REST APIs, n8n, AWS (EC2, Lambda), PostHog, FullStory, GTM, GA4, Cursor, Codex, MCP, Python, API design, PostgreSQL, Redis, WebSockets, GCP, Terraform, Docker, GitLab CI/CD, and Cloudflare.

#### Scenario: Skills are listed
- **WHEN** a visitor opens the home page
- **THEN** each of those skills is visible

### Requirement: Education
The home page SHALL show a Bachelor of Computer Science from Monash University, Clayton, graduated May 2023.

#### Scenario: Degree is visible
- **WHEN** a visitor opens the home page
- **THEN** the education line shows that degree, university, campus, and graduation date
