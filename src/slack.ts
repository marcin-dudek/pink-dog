const requestHandler = async ({ command, ack, client }) => {
  await ack();
  console.info(command);
  await client.chat.postMessage({
    channel: command.user_id,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "New request",
          emoji: true,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Type:* ${command.text}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Created by:* ${command.user_name}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Created at:* ${new Date().toISOString()}`,
        },
      },
      {
        type: "divider",
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "This is a plain text section block?",
        },
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              emoji: true,
              text: "Request",
            },
            style: "primary",
            value: command.text,
            action_id: "request",
          },
          {
            type: "button",
            text: {
              type: "plain_text",
              emoji: true,
              text: "Cancel",
            },
            style: "danger",
            value: command.text,
            action_id: "cancel",
          },
        ],
      },
    ],
  });
};

const requestActionHandler = async ({ body, ack, respond }) => {
  await ack();
  console.info(body);
  await respond({
    replace_original: true,
    blocks: [
      ...body.message.blocks.slice(0, -2),
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "Item requested ✅",
        },
      },
    ],
  });
};

const cancelActionHandler = async ({ body, ack, respond }) => {
  await ack();
  console.info(body);
  await respond({
    replace_original: true,
    blocks: [
      ...body.message.blocks.slice(0, -2),
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "Request cancelled ❌",
        },
      },
    ],
  });
};

export { requestHandler, requestActionHandler, cancelActionHandler };
