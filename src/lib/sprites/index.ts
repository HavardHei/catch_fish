// Hand-authored pixel-art SVG sprites for a 16-bit retro top-down fishing game.
// Built from <rect> pixels on an integer grid for authentic crisp pixel art.
// No gradients, no anti-aliasing, no external refs — inline fills only.

// A pixel-art angler standing on the bank, holding a fishing rod that points
// UP-RIGHT (toward the top of the SVG, i.e. toward the water). ~28x40 viewBox.
export const ANGLER: string = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 40" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
  <!-- fishing rod (thin, angled up-right) -->
  <rect x="13" y="20" width="2" height="2" fill="#5e3a18"/>
  <rect x="15" y="18" width="2" height="2" fill="#5e3a18"/>
  <rect x="17" y="16" width="2" height="2" fill="#5e3a18"/>
  <rect x="19" y="14" width="2" height="2" fill="#8a5a2b"/>
  <rect x="21" y="12" width="2" height="2" fill="#8a5a2b"/>
  <rect x="23" y="10" width="2" height="2" fill="#8a5a2b"/>
  <rect x="25" y="8" width="2" height="2" fill="#8a5a2b"/>
  <!-- rod tip + fishing line dropping down toward the water -->
  <rect x="26" y="6" width="1" height="2" fill="#5e3a18"/>
  <rect x="26" y="8" width="1" height="2" fill="#bfe3f0"/>
  <rect x="25" y="10" width="1" height="2" fill="#bfe3f0"/>
  <rect x="24" y="12" width="1" height="3" fill="#bfe3f0"/>
  <rect x="24" y="15" width="1" height="1" fill="#14202a"/>

  <!-- head -->
  <rect x="11" y="4" width="6" height="1" fill="#14202a"/>
  <rect x="10" y="5" width="8" height="1" fill="#14202a"/>
  <rect x="10" y="6" width="8" height="4" fill="#f2b134"/>
  <rect x="10" y="10" width="8" height="1" fill="#14202a"/>
  <!-- face -->
  <rect x="11" y="7" width="6" height="2" fill="#f2c98a"/>
  <rect x="12" y="7" width="1" height="1" fill="#14202a"/>
  <rect x="15" y="7" width="1" height="1" fill="#14202a"/>

  <!-- body / shirt -->
  <rect x="9" y="11" width="10" height="1" fill="#14202a"/>
  <rect x="9" y="12" width="10" height="7" fill="#e0503a"/>
  <rect x="9" y="12" width="1" height="7" fill="#14202a"/>
  <rect x="18" y="12" width="1" height="7" fill="#14202a"/>
  <!-- chest highlight -->
  <rect x="11" y="13" width="2" height="3" fill="#f06a55"/>

  <!-- left arm (down at side) -->
  <rect x="7" y="13" width="2" height="6" fill="#e0503a"/>
  <rect x="7" y="13" width="1" height="6" fill="#14202a"/>
  <rect x="7" y="19" width="2" height="2" fill="#f2c98a"/>
  <!-- right arm reaching up to grip the rod -->
  <rect x="13" y="18" width="2" height="2" fill="#e0503a"/>
  <rect x="11" y="19" width="2" height="2" fill="#e0503a"/>
  <rect x="13" y="20" width="2" height="2" fill="#f2c98a"/>

  <!-- legs / trousers -->
  <rect x="9" y="19" width="10" height="1" fill="#14202a"/>
  <rect x="9" y="20" width="4" height="9" fill="#2c5d8a"/>
  <rect x="15" y="20" width="4" height="9" fill="#2c5d8a"/>
  <rect x="9" y="20" width="1" height="9" fill="#14202a"/>
  <rect x="18" y="20" width="1" height="9" fill="#14202a"/>
  <rect x="13" y="20" width="2" height="6" fill="#14202a"/>

  <!-- boots -->
  <rect x="8" y="29" width="6" height="1" fill="#14202a"/>
  <rect x="8" y="30" width="6" height="3" fill="#5e3a18"/>
  <rect x="8" y="33" width="7" height="1" fill="#14202a"/>
  <rect x="14" y="29" width="6" height="1" fill="#14202a"/>
  <rect x="14" y="30" width="6" height="3" fill="#5e3a18"/>
  <rect x="13" y="33" width="7" height="1" fill="#14202a"/>
</svg>`;

// Small water-surface decorations. Each value is a complete self-contained <svg>.
export const WATER_SPRITES: Record<string, string> = {
  // A round green lily pad with the classic wedge notch.
  lilypad: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <rect x="5" y="2" width="6" height="1" fill="#2c7d4d"/>
    <rect x="3" y="3" width="10" height="1" fill="#2c7d4d"/>
    <rect x="2" y="4" width="12" height="1" fill="#3fae6a"/>
    <rect x="1" y="5" width="14" height="6" fill="#3fae6a"/>
    <rect x="2" y="11" width="12" height="1" fill="#2c7d4d"/>
    <rect x="3" y="12" width="10" height="1" fill="#2c7d4d"/>
    <rect x="5" y="13" width="6" height="1" fill="#1d5436"/>
    <!-- darker edge + highlight -->
    <rect x="2" y="5" width="2" height="2" fill="#2c7d4d"/>
    <rect x="11" y="8" width="3" height="3" fill="#2c7d4d"/>
    <rect x="4" y="6" width="3" height="2" fill="#5bd089"/>
    <!-- wedge notch -->
    <rect x="8" y="5" width="1" height="3" fill="#bfe3f0"/>
    <rect x="9" y="6" width="2" height="1" fill="#bfe3f0"/>
  </svg>`,

  // A few vertical green reed blades with one brown cattail tip.
  reeds: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- blade 1 -->
    <rect x="3" y="3" width="2" height="11" fill="#3fae6a"/>
    <rect x="3" y="3" width="1" height="11" fill="#2c7d4d"/>
    <!-- blade 2 (curved tip via 1px steps) -->
    <rect x="6" y="1" width="2" height="13" fill="#3fae6a"/>
    <rect x="6" y="1" width="1" height="13" fill="#2c7d4d"/>
    <rect x="8" y="1" width="1" height="2" fill="#3fae6a"/>
    <!-- cattail stalk + brown tip -->
    <rect x="10" y="5" width="2" height="9" fill="#2c7d4d"/>
    <rect x="9" y="2" width="4" height="4" fill="#8a5a2b"/>
    <rect x="9" y="2" width="4" height="1" fill="#5e3a18"/>
    <rect x="9" y="5" width="4" height="1" fill="#5e3a18"/>
    <rect x="10" y="3" width="1" height="2" fill="#a06a35"/>
    <!-- base waterline -->
    <rect x="2" y="14" width="12" height="1" fill="#bfe3f0"/>
  </svg>`,

  // A lily pad with a small pink/white flower.
  waterlily: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- pad -->
    <rect x="2" y="9" width="12" height="1" fill="#2c7d4d"/>
    <rect x="1" y="10" width="14" height="3" fill="#3fae6a"/>
    <rect x="2" y="13" width="12" height="1" fill="#1d5436"/>
    <rect x="3" y="11" width="3" height="1" fill="#5bd089"/>
    <!-- flower petals (pink) -->
    <rect x="7" y="2" width="2" height="2" fill="#ff9ec7"/>
    <rect x="5" y="4" width="2" height="2" fill="#ff9ec7"/>
    <rect x="9" y="4" width="2" height="2" fill="#ff9ec7"/>
    <rect x="4" y="6" width="2" height="2" fill="#ff9ec7"/>
    <rect x="10" y="6" width="2" height="2" fill="#ff9ec7"/>
    <rect x="6" y="6" width="4" height="2" fill="#ffffff"/>
    <!-- flower center -->
    <rect x="7" y="5" width="2" height="2" fill="#f2b134"/>
  </svg>`,

  // A small duck seen from the side/above (body + head + beak).
  duck: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- body -->
    <rect x="2" y="8" width="9" height="1" fill="#14202a"/>
    <rect x="2" y="9" width="9" height="3" fill="#d8c48a"/>
    <rect x="2" y="12" width="9" height="1" fill="#14202a"/>
    <rect x="3" y="9" width="3" height="1" fill="#ece0b8"/>
    <!-- tail tip -->
    <rect x="1" y="9" width="1" height="2" fill="#b8a368"/>
    <!-- head -->
    <rect x="10" y="4" width="4" height="1" fill="#14202a"/>
    <rect x="9" y="5" width="5" height="4" fill="#d8c48a"/>
    <rect x="9" y="9" width="2" height="1" fill="#14202a"/>
    <rect x="9" y="5" width="1" height="4" fill="#14202a"/>
    <rect x="13" y="5" width="1" height="3" fill="#14202a"/>
    <!-- eye -->
    <rect x="11" y="6" width="1" height="1" fill="#14202a"/>
    <!-- beak -->
    <rect x="14" y="6" width="2" height="2" fill="#f2b134"/>
    <rect x="14" y="8" width="1" height="1" fill="#c8901f"/>
    <!-- water ripple -->
    <rect x="2" y="13" width="10" height="1" fill="#bfe3f0"/>
  </svg>`,

  // A red/white floating marker buoy.
  buoy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- top pole/handle -->
    <rect x="7" y="1" width="2" height="2" fill="#14202a"/>
    <rect x="6" y="2" width="4" height="1" fill="#5e3a18"/>
    <!-- buoy body outline -->
    <rect x="5" y="3" width="6" height="1" fill="#14202a"/>
    <rect x="4" y="4" width="8" height="8" fill="#e0503a"/>
    <rect x="4" y="4" width="1" height="8" fill="#14202a"/>
    <rect x="11" y="4" width="1" height="8" fill="#14202a"/>
    <rect x="5" y="12" width="6" height="1" fill="#14202a"/>
    <!-- white band -->
    <rect x="5" y="6" width="6" height="3" fill="#ffffff"/>
    <!-- highlight -->
    <rect x="5" y="4" width="2" height="2" fill="#f06a55"/>
    <!-- waterline + reflection -->
    <rect x="3" y="12" width="10" height="1" fill="#bfe3f0"/>
    <rect x="4" y="13" width="8" height="1" fill="#eaf6ff"/>
  </svg>`,

  // A small cluster of white/pale foam bubbles on the surface.
  foam: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- big bubble -->
    <rect x="4" y="5" width="4" height="1" fill="#bfe3f0"/>
    <rect x="3" y="6" width="6" height="3" fill="#eaf6ff"/>
    <rect x="4" y="9" width="4" height="1" fill="#bfe3f0"/>
    <rect x="4" y="6" width="2" height="1" fill="#ffffff"/>
    <!-- medium bubble -->
    <rect x="9" y="8" width="3" height="1" fill="#bfe3f0"/>
    <rect x="9" y="9" width="3" height="2" fill="#eaf6ff"/>
    <rect x="9" y="11" width="3" height="1" fill="#bfe3f0"/>
    <rect x="9" y="9" width="1" height="1" fill="#ffffff"/>
    <!-- small bubbles -->
    <rect x="11" y="4" width="2" height="2" fill="#eaf6ff"/>
    <rect x="11" y="4" width="1" height="1" fill="#ffffff"/>
    <rect x="6" y="11" width="2" height="2" fill="#eaf6ff"/>
    <rect x="2" y="10" width="1" height="1" fill="#bfe3f0"/>
  </svg>`,
};
