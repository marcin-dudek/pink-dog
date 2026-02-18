import "dotenv/config";
import { App } from "@slack/bolt";

import {
  requestHandler,
  requestActionHandler,
  cancelActionHandler,
} from "./slack";

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  appToken: process.env.SLACK_APP_TOKEN,
  socketMode: true,
});

app.command("/hello", requestHandler);
app.command("/please", requestHandler);
app.action("request", requestActionHandler);
app.action("cancel", cancelActionHandler);

(async () => {
  await app.start();
  console.log("⚡️ Bolt app is running with Socket Mode!");
})();
