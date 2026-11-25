import { mountPhoneScene } from "@/lib/phone-scene";
import { paintScreen } from "@/lib/phone-screen-apps";
import { appsTabs } from "@/lib/phone-tabs-apps";
import { appsChips } from "@/lib/phone-chips";

const host = document.getElementById("phone-scene");
if (host) {
  mountPhoneScene(
    host,
    {
      video: [
        { src: "phone/apps-screen.webm", type: 'video/webm; codecs="vp9"' },
        { src: "phone/apps-screen.mp4", type: 'video/mp4; codecs="avc1.42E01E"' },
      ],
      paintScreen,
      tabs: appsTabs,
      chips: appsChips,
      smallTabs: 3,
    },
    () => host.remove(),
  );
}
