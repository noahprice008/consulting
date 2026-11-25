import { mountPhoneScene } from "@/lib/phone-scene";
import { paintScreen, appsSlides } from "@/lib/phone-screen-apps";
import { appsTabs } from "@/lib/phone-tabs-apps";
import { appsChips } from "@/lib/phone-chips";

const host = document.getElementById("phone-scene");
if (host) {
  mountPhoneScene(
    host,
    {
      slides: appsSlides,
      paintScreen,
      tabs: appsTabs,
      chips: appsChips,
      smallTabs: 3,
    },
    () => host.remove(),
  );
}
