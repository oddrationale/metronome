# Metronome App Specification

## Project Overview
A digital metronome web application that faithfully recreates the experience of a mechanical pyramidal metronome with modern enhancements. Built as a Progressive Web App (PWA) using vanilla HTML, CSS, and JavaScript with modern features.

## Technical Stack
- **HTML5**: Semantic markup
- **CSS3**: Modern features including CSS animations, custom properties (variables), flexbox/grid
- **JavaScript (ES6+)**: Classes, modules, async/await
- **SVG**: For the metronome visual components (pendulum, weight, body)
- **PWA**: Service worker for offline functionality
- **Web Audio API**: For audio playback

## Core Features

### 1. Visual Components
- **Pyramidal body**: Modern minimalist design in SVG
- **Pendulum (rod)**: Swinging mechanism that animates smoothly
- **Weight**: Sliding component on the pendulum that adjusts tempo
- **BPM display**: Digital numeric display with controls
- **Tempo markings**: Traditional musical tempo indicators (Largo, Andante, Allegro, etc.)

### 2. Audio System
- Uses MP3 audio clip for tick sound
- Tick occurs when pendulum crosses center
- Volume control in settings

### 3. Tempo Control

#### BPM Range
- Minimum: 40 BPM
- Maximum: 208 BPM
- Non-adjustable range limits

#### BPM Display Interface
- Numeric display of current BPM
- Up/down buttons:
  - Single press: increment/decrement by preset value
  - Hold: continuous rapid adjustment
- Direct input mode:
  - Click/tap display to enter edit mode
  - Accept only numeric input
  - Mobile: trigger numeric keyboard
  - Validate and constrain to 40-208 range

#### Weight Sliding
**Default Mode (Realistic)**:
- Weight snaps to specific BPM slots (e.g., 40, 44, 48, 52... up to 208)
- Mimics real mechanical metronome behavior
- Discrete positions with tactile snap feel

**Continuous Mode (Optional - via Settings)**:
- Smooth sliding to any BPM value
- Full range 40-208 with granular control

### 4. Interaction Model

#### Starting the Metronome
Two methods:
1. **Tap to start**: Tap/click anywhere on screen (except controls)
   - Pendulum begins swinging from center
2. **Manual swing**: Drag pendulum from center and release
   - Continues swinging at current tempo setting

#### Stopping the Metronome
- Tap/click anywhere on screen while running
- Pendulum jumps backto center (vertical) position

#### Pendulum Interaction
- **While playing**: Can grab and hold pendulum
  - Temporarily pauses automatic swing
  - Still ticks when manually crossing center
  - Releases to continue automatic swing
- **While stopped**: Can freely move pendulum
  - Ticks when crossing center
  - No automatic continuation

#### Weight Interaction
- **While playing**: Cannot adjust weight
  - User must "grab" the pendulum and then be able to slide the weight
- **While stopped**: Can drag weight
  - In default mode: snaps to preset positions
  - In continuous mode: smooth sliding
  - BPM display updates in real-time

### 5. Physics & Animation

#### Pendulum Movement
- Smooth, natural arc motion mimicking real pendulum
- Period (swing duration) determined by weight position:
  - Higher weight position = slower swing = lower BPM
  - Lower weight position = faster swing = higher BPM
- Arc angle/distance adjusts with tempo:
  - Slower tempo = wider swing
  - Faster tempo = tighter swing
- Uses CSS animations or requestAnimationFrame for smoothness
- Natural easing functions (sinusoidal for pendulum motion)

#### Realistic Behaviors
- Weight affects pendulum length (visual and timing)
- Gravity-like motion feel
- Momentum when manually swinging

## Visual Design

### Appearance
- Pyramidal/triangular metronome shape
- Modern minimalist aesthetic
- Clean lines and flat design elements
- SVG-based for scalability

### Theme System
Three themes available in settings:

1. **Light Mode**
   - Clean white/light gray background
   - Dark text and lines
   - Subtle shadows

2. **Dark Mode**
   - Dark background (#1a1a1a or similar)
   - Light text and lines
   - Soft glows instead of shadows

3. **Classic Wood**
   - Warm brown tones
   - Wood grain texture/pattern
   - Brass/gold accents for metal parts
   - Nostalgic feel with modern touch

### Responsive Design
- **Primary target**: Mobile portrait orientation
- **Secondary support**: Desktop browsers
- Scales appropriately to different screen sizes
- Touch-friendly tap targets (minimum 44x44px)
- Maintains aspect ratio

## Settings & Preferences

### Accessible via Settings Panel
- **Theme**: Light / Dark / Classic Wood
- **Weight Mode**: Discrete slots (default) / Continuous
- **Tempo Markings**: Show (default) / Hide
- **Beat Pattern**: Simple (default) / 2/4 / 3/4 / 4/4 / 6/8 / Custom
- **Visual Cue**: Off (default) / Flash / Color pulse
- **Volume**: 0-100% slider

### Persistence
- All settings saved to localStorage
- Last used BPM saved and restored on app launch
- Last used theme restored

## Beat Patterns

### Simple (Default)
- Every beat sounds identical
- Standard tick-tick-tick

### Time Signatures
- **2/4**: Accent on 1st beat (TICK-tick)
- **3/4**: Accent on 1st beat (TICK-tick-tick)
- **4/4**: Accent on 1st beat (TICK-tick-tick-tick)
- **6/8**: Accent on 1st and 4th beats (TICK-tick-tick-TICK-tick-tick)

### Custom
- User defines which beats to accent
- UI to configure pattern

### Implementation
- Use different audio samples or volume for accented beats
- Visual indicator on pendulum or display for beat count

## Visual Feedback (Optional)

### Background Flash
- Brief flash of color on each tick
- Subtle, non-distracting
- Color coordinated with theme

### Color Pulse
- Smooth color transition on each beat
- Pulsates in rhythm
- Background or border effect

## Technical Requirements

### Progressive Web App (PWA)
- **manifest.json**: App metadata, icons, display mode
- **Service Worker**: 
  - Cache HTML, CSS, JS, SVG assets
  - Cache audio files
  - Offline-first strategy
  - Update mechanism for new versions
- **Installable**: Can be added to home screen (mobile/desktop)

### Performance
- Smooth 60fps animations
- Precise timing for audio ticks (Web Audio API for accuracy)
- Minimal jank or lag
- Efficient rendering (avoid reflows)

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features (classes, modules, arrow functions, async/await)
- CSS Grid and Flexbox
- SVG support
- Web Audio API
- Service Worker API

### Accessibility
- Semantic HTML
- ARIA labels where appropriate
- Keyboard navigation support
- Focus indicators
- Screen reader compatibility for controls
- Color contrast compliance (WCAG AA)

## File Structure Suggestion

```
metronome/
├── index.html
├── manifest.json
├── sw.js (service worker)
├── public/
│   ├── icons/ (PWA icons)
│   └── audio/
│       └── tick.mp3
├── src/
│   ├── main.js
│   ├── components/
│   │   ├── Metronome.js
│   │   ├── Pendulum.js
│   │   ├── Weight.js
│   │   ├── BPMDisplay.js
│   │   ├── Settings.js
│   │   └── TempoMarkings.js
│   ├── utils/
│   │   ├── audio.js
│   │   ├── storage.js
│   │   ├── physics.js
│   │   └── constants.js
│   ├── styles/
│   │   ├── main.css
│   │   ├── themes.css
│   │   └── animations.css
│   └── types/
│       └── metronome.d.ts
```

## Implementation Notes

### Tempo Marking References
Standard metronome markings (BPM ranges):
- **Larghissimo**: 40-60 BPM
- **Largo**: 40-60 BPM
- **Larghetto**: 60-66 BPM
- **Adagio**: 66-76 BPM
- **Andante**: 76-108 BPM
- **Moderato**: 108-120 BPM
- **Allegro**: 120-156 BPM
- **Presto**: 168-200 BPM
- **Prestissimo**: 200-208 BPM

### Physics Calculations
Period of pendulum (simplified for visual effect):
```
T = 60 / BPM (seconds per beat)
```

Visual length adjustment based on BPM for realistic appearance.

### SVG Structure
```svg
<svg id="metronome">
  <g id="metronome-body">
    <!-- Pyramidal shape -->
  </g>
  <g id="pendulum-assembly">
    <line id="pendulum-rod" />
    <circle id="weight" />
  </g>
  <g id="tempo-markings">
    <!-- Text labels for Largo, Allegro, etc. -->
  </g>
</svg>
```

### State Management
Use a class-based state management:
```javascript
class MetronomeState {
  isPlaying: boolean
  bpm: number
  beatPattern: string
  currentBeat: number
  theme: string
  settings: object
}
```

### Audio Timing
- Use Web Audio API's precise timing
- Schedule audio ahead of time (lookahead scheduling)
- Compensate for any visual-audio drift

### Touch Gestures
- Tap to start/stop
- Drag pendulum
- Drag weight (with vertical constraint)
- Settings panel swipe/button
- Prevent default touch behaviors where needed

## User Experience Goals

1. **Intuitive**: Works like expected for anyone familiar with metronomes
2. **Responsive**: Immediate feedback to all interactions
3. **Smooth**: Butter-smooth animations at 60fps
4. **Realistic**: Behaves like a physical metronome
5. **Delightful**: Small touches that make it enjoyable to use
6. **Reliable**: Works offline, saves state, always consistent
7. **Accessible**: Usable by everyone, including keyboard/screen reader users

## Future Enhancements (Out of Scope for V1)
- Multiple sound options (wood click, digital beep, etc.)
- Tempo tap feature (tap to set BPM)
- Subdivision options (eighth notes, triplets, etc.)
- Polyrhythm support
- Practice timer
- Tempo curves (gradual acceleration/deceleration)
- Export practice sessions

## Success Criteria
- [ ] Smooth pendulum animation at all BPM settings
- [ ] Accurate timing (±5ms tolerance)
- [ ] Works offline as PWA
- [ ] Settings persist across sessions
- [ ] Touch interactions feel natural on mobile
- [ ] All three themes fully functional
- [ ] Performs well on mid-range mobile devices
- [ ] Audio and visual are synchronized
