export type SceneTab = {
  id: string;
  /** Redraws the whole card for time `t` (seconds). Loops on its own. */
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
};

export type PhoneSceneConfig = {
  /** Still images for the phone's screen, shown one after another with a soft cross-fade. */
  slides?: (string | ((ctx: CanvasRenderingContext2D, w: number, h: number) => void))[];
  /** How long each slide stays up, in milliseconds. Defaults to 3600. */
  slideMs?: number;
  /** Drawn once, shown until the first slide is ready and for people who want less motion. */
  paintScreen: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Floating tabs. The first few are used on small screens. */
  tabs: SceneTab[];
  /** Small chips on a wider, slower orbit the other way round: little touches that fill the space. */
  chips?: SceneTab[];
  /** How many tabs to show on a phone-sized screen. */
  smallTabs: number;
  /** Colours: the glow and rings around the phone. */
  glow?: string;
  ring?: number;
  ring2?: number;
};
