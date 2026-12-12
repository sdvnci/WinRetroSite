import Environment from "./environment.js";
import { Window } from "./Windows/window.js";
import Popup from "./Windows/timedwindow.js";
import { Icon } from "./Icon.js";
import MusicPlayer from "./Windows/musicplayer.js";
import SecretWindow from "./Windows/secretwindow.js";

/** @import {WindowConfig} from './Windows/window.js' */
/** @import {IconConfig} from './Icon.js' */
/** @import {TaskbarConfig} from './Taskbar.js'*/
/** @import {TaskbarButtonConfig} from './environment.js*/
/** @import {EnvironmentConfig} from './environment.js' */
/** @import {EnvironmentConfigStyleGuide} from './environment.js' */

const loadingScreen = document.getElementById("FullScreenLoading");
let splashDismissed = false;

/**
 * Resolve once a window has swapped in its real content (or timed out), so
 * the splash screen reflects actual readiness rather than a fixed timer.
 * @param {Window} win
 * @param {number} [timeout=8000]
 * @returns {Promise<void>}
 */
const waitForWindowContent = (win, timeout = 8000) =>
  new Promise((resolve) => {
    if (win.contentLoaded) {
      resolve();
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, timeout);
    win.on("contentLoaded", finish);
  });

const fadeOutLoadingScreen = () => {
  if (!loadingScreen || splashDismissed) return;
  splashDismissed = true;

  let opacity = 1;
  const FADE_STEP = 0.02;

  const fadeOut = () => {
    opacity -= FADE_STEP;
    loadingScreen.style.opacity = Math.max(0, opacity);
    if (opacity > 0) {
      requestAnimationFrame(fadeOut);
    } else {
      loadingScreen.style.display = "none";
      loadingScreen.style.pointerEvents = "none";
    }
  };
  requestAnimationFrame(fadeOut);
};

// Keep the boot screen up for at least a beat, but never hide it before the
// initial windows have painted their content.
const splashMinimum = new Promise((resolve) => setTimeout(resolve, 1000));

/** @type {Map<string, WindowConfig>} */
const startupwindows = new Map([
  [
    "welcome",
    {
      height: 700,
      width: 500,
      x: 50,
      y: 50,
      position: "center",
      icon: null,
      title: "Welcome!",
      content: "<p>This is a test</p>",
      initialURL: "/welcome",
      styles: {
        minHeight: "10px",
        minWidth: "10px",
      },
    },
  ],
  [
    "music",
    {
      type: MusicPlayer,
      width: 400,
      height: 400,
      x: 50,
      y: 100,
      position: "center",
      icon: null,
      title: "Music Player",
      content: '<div id="music-player"></div>',
      tracks: [
        {
          title: "Cheesed - Violet Mirrors",
          url: "/audio/Cheesed.wav",
        },
        {
          title: "Bill_Nye - Tadj Cazaubon & Violet Mirrors",
          url: "/audio/Bill_Nye.wav",
        },
        {
          title: "Grey Skies - Molly",
          url: "/audio/grey_skies.wav",
        },
        {
          title: "Jello - WayKool",
          url: "/audio/jello.mp3",
        },
        {
          title: "Discotheque Diner - Molly",
          url: "/audio/discotheque_diner.wav",
        },
        {
          title: "Weather - Tadj Cazaubon & Violet Mirrors",
          url: "/audio/Weather.wav",
        },
        {
          title: "Jonathan Seagull - Molly",
          url: "/audio/jonathan_seagull.wav",
        },
        {
          title: "Boomer - Violet Mirrors",
          url: "/audio/boomer.wav",
        },
        {
          title: "In Awe of The Machine - Tadj Cazaubon & Violet Mirrors",
          url: "/audio/machine.wav",
        },
      ],
      styles: {
        titlebar_fontsize: "12px",
        minHeight: "10px",
        minWidth: "10px",
      },
    },
  ],
  [
    "projects",
    {
      height: 925,
      width: 730,
      x: 250,
      y: 150,
      position: "cascade",
      icon: null,
      title: "Projects!",
      content: "<p>Projects</p>",
      initialURL: "/projects",
      styles: { minHeight: "10px", minWidth: "10px" },
    },
  ],
  [
    "resume",
    {
      height: 900,
      width: 750,
      position: "center",
      icon: null,
      title: "Resume",
      content: "<p>Resume</p>",
      initialURL: "/resume",
      singleInstance: true,
      styles: { minHeight: "300px", minWidth: "300px" },
    },
  ],
  [
    "contact",
    {
      height: 500,
      width: 400,
      icon: null,
      title: "Contact",
      content: "<p>Contact</p>",
      initialURL: "/contact",
      styles: {
        minHeight: "550px",
        minWidth: "300px",
      },
    },
  ],
  [
    "about",
    {
      height: 600,
      width: 550,
      position: "center",
      icon: null,
      title: "Who I Am",
      content: "<p>About</p>",
      initialURL: "/about",
      styles: {
        minHeight: "550px",
        minWidth: "300px",
      },
    },
  ],
  [
    "popup",
    {
      height: 100,
      width: 300,
      icon: "/icons/messages.png",
      title: "Message",
      content: "<p>This is a popup message</p>",
      styles: {},
    },
  ],
  [
    "doom",
    {
      height: 600,
      width: 1000,
      icon: "icons/doom.png",
      title: "Doom",
      content: "<p>Doom</p>",
      initialURL: "/doom",
      singleInstance: true,
      styles: {
        minHeight: "10px",
        minWidth: "10px",
      },
    },
  ],
  [
    "secrets",
    {
      height: 300,
      width: 350,
      icon: "icons/secrets.png",
      title: "Secrets",
      content: "<p>secrets</p>",
      initialURL: "/secrets",
      singleInstance: true,
      styles: {
        minHeight: "10px",
        minWidth: "10px",
      },
    },
  ],
]);

/** @type {Map<typeof Window, WindowConfig>} */
const windowDefaults = new Map([
  [
    Window,
    {
      x: 50,
      y: 50,
      icon: null,
      styles: {
        minWidth: 200,
        minHeight: 100,
      },
    },
  ],
  [
    Popup,
    {
      x: 50,
      y: 50,
      icon: null,
      styles: {
        minWidth: 150,
        minHeight: 75,
      },
    },
  ],
  [
    MusicPlayer,
    {
      x: 50,
      y: 50,
      icon: null,
      styles: {
        minWidth: 300,
        minHeight: 200,
      },
    },
  ],
  [
    SecretWindow,
    {
      x: 50,
      y: 50,
      icon: null,
      styles: {
        minWidth: 200,
        minHeight: 100,
      },
    },
  ],
]);

/**@type {EnvironmentConfig} */
const envconfig = {
  windowDefaults: windowDefaults,
  startupWindows: startupwindows,
  iconLoadDelay: 275,
  zIndexBase: 100,
  styles: {},
};

try {
  const savedState = JSON.parse(localStorage.getItem("windowEnvironmentState") || "null");
  if (savedState && savedState.windows && savedState.windows.length > 0) {
    envconfig.savedState = savedState;
  }
} catch (e) {
  console.error("Failed to restore window state:", e);
}

const env = new Environment(envconfig);

window.environment = env;
window.windowType = Window;
window.musicPlayerType = MusicPlayer;
window.projectsWindowConfig = startupwindows.get("projects");
window.contactWindowConfig = startupwindows.get("contact");
window.musicWindowConfig = startupwindows.get("music");
window.resumeWindowConfig = startupwindows.get("resume");

/** @type {IconConfig[]} - Default icons to be added to the desktop*/
const icons = [
  {
    title: "Welcome",
    image: "images/clippy.gif",
    onhover: "images/clippy_closeup.gif",
    x: 20,
    y: 50,
    clickhandler: () => env.newWindow(Window, startupwindows.get("welcome")),
  },
  {
    title: "Current Projects",
    image: "icons/console.png",
    onhover: "icons/console.png",
    x: 20,
    y: 175,
    content: "",
    clickhandler: () => env.newWindow(Window, startupwindows.get("projects")),
  },
  {
    title: "Music",
    image: "icons/music.png",
    onhover: "icons/music.png",
    x: 20,
    y: 300,
    clickhandler: () => env.newWindow(MusicPlayer, startupwindows.get("music")),
  },
  {
    title: "Doom",
    image: "icons/doom.png",
    onhover: "icons/doom.png",
    x: 20,
    y: 425,
    clickhandler: () => env.newWindow(Window, startupwindows.get("doom")),
  },
  {
    title: "Secrets",
    image: "icons/secrets.png",
    onhover: "icons/secrets.png",
    x: 20,
    y: 550,
    clickhandler: () =>
      env.newWindow(SecretWindow, startupwindows.get("secrets")),
  },
];

/** @type {TaskbarButtonConfig[]} - Default taskbar buttons to be added to the taskbar*/
const taskbarButtons = [
  {
    title: "Welcome",
    clickhandler: () => env.newWindow(Window, startupwindows.get("welcome")),
  },
  {
    title: "Projects",
    clickhandler: () => env.newWindow(Window, startupwindows.get("projects")),
  },
  {
    title: "Contact",
    clickhandler: () => env.newWindow(Window, startupwindows.get("contact")),
  },
  {
    title: "Source",
    clickhandler: () =>
      window.open("https://github.com/sdvnci/devinciSpaceMonolith"),
  },
  {
    title: "About Me",
    clickhandler: () => env.newWindow(Window, startupwindows.get("about")),
  },
];

env.addTaskbarIcons(taskbarButtons);
env.addDesktopIcons(icons, envconfig.iconLoadDelay);

env.on("ready", async () => {
  const aboutCfg = { ...startupwindows.get("about"), x: 120, y: 80 };
  const welcomeCfg = { ...startupwindows.get("welcome"), x: 700, y: 60 };
  const musicCfg = { ...startupwindows.get("music"), x: 1000, y: 300 };

  // Open all initial windows immediately; their fetches and images run in
  // parallel instead of waiting on artificial stagger timers.
  const startupWindows = [
    env.newWindow(Window, aboutCfg),
    env.newWindow(Window, welcomeCfg),
    env.newWindow(MusicPlayer, musicCfg),
  ];

  await Promise.all([
    splashMinimum,
    ...startupWindows.map((win) => waitForWindowContent(win)),
  ]);
  fadeOutLoadingScreen();
});
