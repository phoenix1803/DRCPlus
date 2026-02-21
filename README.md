
![React Native](https://img.shields.io/badge/React_Native-0.83-61DAFB?style=flat&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat&logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-green?style=flat)
![AI](https://img.shields.io/badge/AI-On--Device%20LLM-blueviolet?style=flat)
![License](https://img.shields.io/badge/License-Proprietary-lightgrey?style=flat)

<p align="center">
  <img src="logo.png" alt="DRC+ Logo" width="200" />
</p>

<h1 align="center">DRC+</h1>

<p align="center">
  On-device PCB design rule checking powered by local AI inference.
</p>

<p align="center">
  Import KiCad board layouts, run automated analysis, and get AI-generated explanations for every issue -- all entirely offline, entirely on your phone.
</p>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Use Cases](#use-cases)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Screens and User Flow](#screens-and-user-flow)
- [PCB Analysis Engine](#pcb-analysis-engine)
- [On-Device AI](#on-device-ai)
- [Design System](#design-system)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running on Android](#running-on-android)
  - [Running on iOS](#running-on-ios)
- [Configuration](#configuration)
- [Testing](#testing)
- [Supported Formats](#supported-formats)
- [Roadmap](#roadmap)

---

## Overview

DRC+ is a mobile application that brings PCB (Printed Circuit Board) design rule checking directly to Android and iOS devices. It parses KiCad PCB layout files, runs a suite of design rule checks, renders a visual board preview using SVG, and leverages an on-device large language model to provide natural-language explanations of detected issues.

No cloud connectivity is required. The AI inference engine runs locally using quantized models, ensuring that proprietary board designs never leave the device.

---

## Key Features

- **Offline-first analysis** -- Every computation happens on-device. No data is uploaded to any server.
- **KiCad S-Expression parser** -- Reads `.kicad_pcb` files natively, extracting layers, nets, vias, tracks, and board geometry.
- **Automated DRC rule checks** -- Validates minimum trace width, layer stackup parity, board area constraints, and more.
- **SVG board preview** -- Renders parsed tracks and board outlines as an interactive SVG visualization with front/back copper layer differentiation.
- **AI-powered explanations** -- Uses a locally downloaded LLM (Cactus / LFM-2 VL 450M, INT4 quantized) to generate technical explanations for each detected issue.
- **AI-assisted board size detection** -- When edge cut geometry is missing, the AI model infers board dimensions from file metadata and text annotations.
- **Severity classification** -- Issues are categorized as Critical, Warning, or Advisory for quick triage.
- **Recent projects** -- Previously imported boards are listed for quick re-access.
- **Dark theme** -- Purpose-built dark interface designed for extended review sessions.

---

## Use Cases

**Field review of PCB designs** -- Hardware engineers working on-site or in manufacturing environments can import board files from a laptop or shared drive and run a quick DRC pass without needing a full EDA workstation.

**Design handoff verification** -- When receiving board files from a contractor or teammate, run a local DRC check before opening them in KiCad to catch obvious violations early.

**Educational tool** -- Students learning PCB design can import their boards and receive AI-generated explanations of why certain design rules matter, accelerating the learning curve.

**Air-gapped environments** -- Defense, aerospace, and other industries that prohibit cloud-based tools can use DRC+ for preliminary checks, since all processing is local and no network access is required.

**Quick sanity checks** -- Before submitting a board to fabrication, do a final pass on your phone to catch trace width violations, odd layer counts, or undersized board areas.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.83 |
| Language | TypeScript 5.8 |
| Navigation | React Navigation 7 (Native Stack) |
| AI Inference | Cactus React Native (on-device LLM) |
| AI Model | LFM-2 VL 450M (INT4 quantization) |
| File Access | react-native-document-picker, react-native-fs |
| SVG Rendering | react-native-svg |
| Icons | react-native-vector-icons (MaterialIcons) |
| Safe Area | react-native-safe-area-context |
| Screens | react-native-screens |
| Native Modules | react-native-nitro-modules |
| Testing | Jest, React Test Renderer |
| Build | Metro Bundler, Gradle (Android), CocoaPods (iOS) |

---

## Architecture

```
+------------------------------------------------------------+
|                        React Native App                     |
|                                                             |
|  +------------------+    +------------------------------+   |
|  |    Navigation     |    |        Theme System          |   |
|  |  (Native Stack)   |    |  Colors / Typography / Grid  |   |
|  +--------+---------+    +------------------------------+   |
|           |                                                 |
|  +--------v-------------------------------------------------+
|  |                        Screens                           |
|  |  Engine Setup -> Project Import -> Board Overview        |
|  |  -> Analysis Progress -> Issues List -> Issue Detail     |
|  +--------+-------------------------------------------------+
|           |                                                 |
|  +--------v------------------+   +--------------------------+
|  |     PCB Engine            |   |    AI Engine (Cactus)    |
|  |  - S-Expr Parser         |   |  - Model Download        |
|  |  - Rule Checker           |   |  - Local Inference       |
|  |  - Board Analyzer         |   |  - Issue Explanation     |
|  +---------------------------+   +--------------------------+
|           |                               |                 |
|  +--------v-------------------------------v-----------------+
|  |                  Storage / File System                    |
|  |  - Document Picker (import)                              |
|  |  - RNFS (read/cache)                                     |
|  |  - Projects store                                        |
|  +----------------------------------------------------------+
```

---

## Project Structure

```
DRCPlus/
  App.tsx                   # Root component, delegates to src/app.tsx
  src/
    app.tsx                 # Navigation container, screen stack, engine gate
    cactus/
      localInference.ts     # Prompt construction and AI completion for issue explanations
      modelConfig.ts        # Model ID and quantization settings
      useLocalModel.ts      # React hook for model lifecycle (download, init, reset)
    components/
      AppHeader.tsx          # Top bar with title, back button, optional action
      BoardPreview.tsx       # SVG rendering of parsed PCB track data
      IssueRow.tsx           # Single issue list item with severity dot
      PrimaryButton.tsx      # Rectangular outlined action button
      ProgressStep.tsx       # Analysis step indicator (pending/current/completed)
      SeverityBadge.tsx      # Colored severity text display
    pcb/
      analyzer.ts            # Orchestrates parsing, rule checks, and AI-assisted detection
      drcRules.ts            # Rule definitions (differential pair, min width, via stitching)
      parser.ts              # KiCad .kicad_pcb S-Expression file parser
    screens/
      AnalysisProgressScreen.tsx   # Stepped progress UI during board analysis
      BoardOverviewScreen.tsx      # Project summary with metrics and board preview
      EngineSetupScreen.tsx        # One-time AI model download and initialization
      IssueDetailScreen.tsx        # Single issue view with AI explanation
      IssuesListScreen.tsx         # Grouped issue list by severity
      ProjectImportScreen.tsx      # File picker and recent projects list
    storage/
      cache.ts               # Cache abstraction (placeholder)
      projects.ts             # Recent projects data and mock board data
    theme/
      colors.ts              # Dark theme color palette
      spacing.ts             # Grid, padding, and radius constants
      typography.ts           # Font family, size, and weight definitions
  android/                   # Android native project (Gradle)
  ios/                       # iOS native project (Xcode, CocoaPods)
```

---

## Screens and User Flow

The application follows a linear flow with the ability to navigate back from any screen.

### 1. Engine Setup

The first screen the user sees on a fresh install. The on-device AI model (LFM-2 VL 450M) must be downloaded once. A progress bar tracks the download. Once complete, the model initializes and the user is forwarded to the main screen automatically.

This screen only appears when the model has not been downloaded yet. On subsequent launches, the app skips directly to Project Import.

### 2. Project Import

The main landing screen. Users can:

- **Import a PCB file** by tapping the upload area, which opens the system document picker filtered for all file types (targeting `.kicad_pcb` files).
- **Select a recent project** from the list below, which navigates directly to the Board Overview.

When a file is imported, it is copied to the app's cache directory and parsed immediately. The parsed data (layers, nets, vias, tracks, board dimensions) is passed forward.

### 3. Board Overview

Displays a summary of the imported or selected board:

- Filename
- Layer count
- Net count
- Via count
- Board dimensions (mm)

Below the metrics, a **Board Preview** renders the parsed track data as colored SVG lines. Front copper tracks are shown in red, back copper tracks in blue.

A "Run Local Analysis" button initiates the DRC check.

### 4. Analysis Progress

A stepped progress screen that walks through four phases:

1. Parsing layout
2. Evaluating design rules
3. Analyzing routing patterns
4. Classifying risks

Each step transitions with a brief delay to provide visual feedback. During the final step, the actual analysis runs, invoking the PCB analyzer with the AI model for any supplementary detection. On completion, the user is navigated to the Issues List.

### 5. Issues List

All detected issues are displayed in a sectioned list, grouped by severity:

- **Critical** -- Violations that are likely to cause functional failure (e.g., trace width below minimum).
- **Warning** -- Issues that may affect reliability or manufacturability (e.g., odd layer count).
- **Advisory** -- Informational findings that warrant attention (e.g., small board area, AI-detected dimensions).

Each row shows a colored severity dot and the issue summary. Tapping a row navigates to the Issue Detail screen.

### 6. Issue Detail

Shows the full details of a single issue:

- Issue summary
- Severity badge (colored text)
- Board preview (contextual)
- AI-generated explanation (produced by the local LLM in real time)
- Observed description (static text from the analyzer)

The AI explanation is generated fresh each time the screen is opened, using the issue summary and context as input to the local model.

---

## PCB Analysis Engine

### Parser

The parser reads KiCad `.kicad_pcb` files, which use an S-Expression format. It extracts:

| Data | Method |
|---|---|
| Layer count | Regex match on `(layers ...)` block, counting signal layers |
| Net count | Counting `(net N "name")` expressions |
| Track segments | Extracting `(segment ...)` blocks with start/end coordinates, width, layer, and net |
| Via count | Counting `(via (at ...` occurrences |
| Board dimensions | Parsing `(gr_line ... (layer "Edge.Cuts"))` to compute bounding box from edge cuts |
| Text annotations | Extracting `(gr_text "...")` content for AI consumption |

If edge cut geometry is not found, the parser falls back to estimating board size from the bounding box of all track segments.

### Analyzer

The analyzer applies rule checks to the parsed board data:

| Rule | Severity | Description |
|---|---|---|
| Minimum trace width | Critical | Flags any track segment narrower than 0.2mm. Reports individual violations up to a limit of 5, then summarizes remaining count. |
| Layer stackup parity | Warning | Flags boards with an odd number of signal layers, which can cause warping during manufacturing. |
| Board area minimum | Advisory | Flags boards with a total area under 100 mm squared, suggesting panelization for assembly. |
| AI size detection | Advisory | When board dimensions cannot be determined from geometry, the AI model attempts to extract dimensions from file text and comments. |

When no file URI is provided (demo mode), the analyzer returns a set of hardcoded sample issues for demonstration purposes.

### Rule Definitions

Defines the catalog of available rules with their IDs, display names, and default severity levels:

| Rule ID | Name | Default Severity |
|---|---|---|
| `diff_pair` | Differential Pair Spacing | Critical |
| `min_width` | Minimum Trace Width | Critical |
| `via_stitch` | Via Stitching | Warning |

---

## On-Device AI

### Model

DRC+ uses the **LFM-2 VL 450M** model with INT4 quantization via the Cactus React Native SDK. This model is small enough to run on modern mobile devices while providing useful natural-language generation capabilities.

### Model Lifecycle

1. **Download** -- On first launch, the Engine Setup screen triggers a one-time model download. Progress is tracked via a callback.
2. **Initialization** -- After download, the model is initialized into memory. The `useLocalModel` hook manages this lifecycle.
3. **Inference** -- The model is used for two purposes:
   - Generating technical explanations for detected issues (via `localInference.ts`)
   - Detecting board dimensions from text when geometry data is absent (via `analyzer.ts`)
4. **Reset** -- When leaving the Issue Detail screen, the model instance is reset to free memory.

### Prompt Design

Issue explanations use a system prompt that instructs the model to behave as a "PCB layout analysis engine" and explain issues "concisely and technically." Temperature is set to 0.2 with a max token limit of 120 to keep responses focused.

Board size detection uses a system prompt that asks the model to extract dimensions from raw text and return structured JSON. Temperature is set to 0.1 with a max token limit of 60.

---

## Design System

The application uses a custom dark theme with the Inter font family.

### Colors

| Token | Value | Usage |
|---|---|---|
| `background` | `#0E0F11` | Screen backgrounds |
| `surface` | `#15171A` | Cards, containers |
| `divider` | `#24262B` | Borders, separators |
| `text.primary` | `#E6E6E6` | Main text |
| `text.secondary` | `#A8ACB3` | Supporting text |
| `text.muted` | `#6F737A` | Metadata, labels |
| `status.critical` | `#D14C4C` | Critical severity |
| `status.warning` | `#D1A94C` | Warning severity |
| `status.advisory` | `#6F8FD1` | Advisory severity |

### Typography

| Style | Size | Weight |
|---|---|---|
| Screen title | 18px | Medium (500) |
| Section header | 14px | Medium (500) |
| Body | 13px | Regular (400) |
| Metadata | 11px | Regular (400) |

### Spacing

| Token | Value |
|---|---|
| Grid unit | 8px |
| Padding | 16px |
| Card radius | 4px |

---

## Getting Started

### Prerequisites

- Node.js >= 20
- npm or Yarn
- React Native CLI
- Android Studio with SDK (for Android builds)
- Xcode 15+ with CocoaPods (for iOS builds)
- A physical device is recommended for AI inference testing (emulators may be slow)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd DRCPlus

# Install JavaScript dependencies
npm install

# Install iOS native dependencies
cd ios
bundle install
bundle exec pod install
cd ..
```

### Running on Android

```bash
# Start Metro bundler
npm start

# In a separate terminal, build and run on a connected device or emulator
npm run android
```

### Running on iOS

```bash
# Start Metro bundler
npm start

# In a separate terminal, build and run on a simulator or device
npm run ios
```

---

## Configuration

### AI Model

The model ID and quantization options are defined in `src/cactus/modelConfig.ts`:

```typescript
export const MODEL_ID = 'lfm2-vl-450m';

export const MODEL_OPTIONS = {
    quantization: 'int4' as const,
    pro: false,
};
```

To use a different model, change `MODEL_ID` to any model supported by the Cactus SDK and adjust quantization as needed.

### DRC Rules

Minimum trace width and other thresholds are defined inline in `src/pcb/analyzer.ts`. The minimum width threshold is currently set to `0.2mm`. Modify the `MIN_WIDTH` constant to adjust.

---

## Testing

```bash
npm test
```

Tests are configured with Jest and use React Test Renderer for component snapshot testing. Test files are located in the `__tests__/` directory.

---

## Supported Formats

| Format | Extension | Status |
|---|---|---|
| KiCad PCB | `.kicad_pcb` | Supported |
| Altium | `.PcbDoc` | Planned |
| Eagle | `.brd` | Planned |
| Gerber | `.gbr` | Planned |

---

## Roadmap

- Differential pair spacing analysis with geometric validation
- Via stitching density checks
- Clearance and creepage distance verification
- Gerber and Altium file format support
- Export analysis reports as PDF
- Shareable issue annotations
- Configurable rule profiles per design standard (IPC-2221, IPC-7351)
- Multi-board project support
