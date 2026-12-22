import { assert, test, describe } from "vitest";
import {
  AlertBlock,
  AnyHomeTabBlock,
  AnyMessageBlock,
  AnyModalBlock,
  AnyRichTextBlockElement,
  AuthProviderBlock,
  Button,
  CardBlock,
  CarouselBlock,
  ContainerBlock,
  ContextActionsBlock,
  DataTableBlock,
  DataVisualizationBlock,
  LayoutBlock,
  MarkdownBlock,
  MessageInputBlock,
  PlanBlock,
  QuestionBlock,
  RichTextBlock,
  SectionBlock,
  TableBlock,
  TaskCardBlock,
} from "../src/index";

describe("Block Kit types", () => {
  test("parse rich_text_input with min_lines and max_lines", async () => {
    const block: MessageInputBlock = {
      type: "input",
      label: { type: "plain_text", text: "Body" },
      element: { type: "rich_text_input", action_id: "body", min_lines: 3, max_lines: 20 },
    };
    assert.equal(block.element.type, "rich_text_input");
  });

  test("parse rich text ones", async () => {
    // Verify if this compiles
    const blocks: RichTextBlock[] = [
      {
        type: "rich_text",
        elements: [
          {
            type: "rich_text_section",
            elements: [
              {
                type: "text",
                text: "Hello world",
                style: { bold: true, italic: true, strike: true, underline: true, code: true },
              },
              {
                type: "channel",
                channel_id: "C0123456789",
                style: {
                  bold: true,
                  italic: true,
                  strike: true,
                },
              },
              {
                type: "user",
                user_id: "U0123456789",
                style: { bold: true, italic: true, strike: true },
              },
              {
                type: "emoji",
                name: "+1",
                style: { bold: true, italic: true, strike: true },
              },
              {
                type: "link",
                url: "https:///www.slack.com",
                text: "Link here",
                style: { bold: true, italic: true, strike: true, code: true },
              },
              {
                type: "team",
                team_id: "T0123456789",
                style: { bold: true, italic: true, strike: true },
              },
              {
                type: "usergroup",
                usergroup_id: "S0123456789",
                style: { bold: true, italic: true, strike: true },
              },
              {
                type: "date",
                timestamp: 1703908656,
                format: "YYYY-MM-DD",
                style: { bold: true, italic: true, strike: true, code: true },
              },
              {
                type: "broadcast",
                range: "here",
                style: { bold: true, italic: true, strike: true },
              },
              {
                type: "color",
                value: "red",
                style: { bold: true, italic: true, strike: true },
              },
            ],
          },
        ],
      },
    ];
    assert.equal(blocks.length, 1);
  });

  test("parse tag, citation, file, list_record and salesforce_data_field rich text elements", async () => {
    const block: RichTextBlock = {
      type: "rich_text",
      elements: [
        {
          type: "rich_text_section",
          elements: [
            { type: "tag", text: "Done", color: "green", style: { bold: true } },
            { type: "tag", text: "No color" },
            {
              type: "citation",
              url: "https://example.com/report",
              text: "Q4 report",
              index: 1,
              from_llm: true,
              details: { citation_type: "web", display_name: "Example", title: "Q4 report", snippet: "Revenue grew" },
            },
            {
              type: "citation",
              url: "https://example.slack.com/archives/C123/p123",
              text: "Thread",
              is_slack_url: true,
              details: { citation_type: "message", channel: "C123", message_ts: "1700000000.000100" },
            },
            { type: "citation", url: "https://x", text: "x", details: { citation_type: "file", file_id: "F1", descriptor: "Canvas" } },
            { type: "citation", url: "https://x", text: "x", details: { citation_type: "external", app_name: "Drive" } },
            { type: "citation", url: "https://x", text: "x", details: { citation_type: "memory", memory_id: "M1" } },
            { type: "file", file_id: "F0123456789", text: "contract.pdf", url: "https://files.slack.com/f", is_skill_invocation: false },
            { type: "list_record", file_id: "F0123456789", record_id: "Rec1", view_id: "View1", text: "Launch", url: "https://x" },
            {
              type: "salesforce_data_field",
              salesforce_record_id: "001xx000003DGb2AAG",
              salesforce_field_label: "Amount",
              salesforce_field_api_name: "Amount__c",
              salesforce_include_field_label: true,
            },
          ],
        },
      ],
    };
    assert.equal(block.elements[0].type, "rich_text_section");
  });
  test("parse image blocks/elements", async () => {
    // Verify if this compiles
    const blocks: AnyMessageBlock[] = [
      {
        type: "image",
        image_url: "https://example.com",
        alt_text: "alt",
      },
      {
        type: "image",
        slack_file: { url: "https://slack.com" },
        alt_text: "alt",
      },
      {
        type: "image",
        slack_file: { id: "F111" },
        alt_text: "alt",
      },
      {
        type: "section",
        accessory: {
          type: "image",
          image_url: "https://example.com",
          alt_text: "alt",
        },
      },
      {
        type: "section",
        accessory: {
          type: "image",
          slack_file: { url: "https://slack.com" },
          alt_text: "alt",
        },
      },
      {
        type: "section",
        accessory: {
          type: "image",
          slack_file: { id: "F111" },
          alt_text: "alt",
        },
      },
    ];
    assert.equal(blocks.length, 6);
  });

  test("parse description for an option", async () => {
    // Verify if this compiles
    const blocks: MessageInputBlock[] = [
      {
        type: "input",
        block_id: "1",
        label: { type: "plain_text", text: "Checkbox" },
        element: {
          type: "checkboxes",
          options: [
            {
              text: { type: "plain_text", text: "1-p-p" },
              description: { type: "plain_text", text: "1-p-p" },
            },
            {
              text: { type: "plain_text", text: "1-p-m" },
              description: { type: "mrkdwn", text: "1-p-m" },
            },
            {
              text: { type: "mrkdwn", text: "1-m-p" },
              description: { type: "plain_text", text: "1-m-p" },
            },
            {
              text: { type: "mrkdwn", text: "1-m-m" },
              description: { type: "mrkdwn", text: "1-m-m" },
            },
          ],
        },
      },
      {
        type: "input",
        block_id: "2",
        label: { type: "plain_text", text: "Radio Buttons" },
        element: {
          type: "radio_buttons",
          options: [
            {
              text: { type: "plain_text", text: "2-p-p" },
              description: { type: "plain_text", text: "2-p-p" },
            },
            {
              text: { type: "plain_text", text: "2-p-m" },
              description: { type: "mrkdwn", text: "2-p-m" },
            },
            {
              text: { type: "mrkdwn", text: "2-m-p" },
              description: { type: "plain_text", text: "2-m-p" },
            },
            {
              text: { type: "mrkdwn", text: "2-m-m" },
              description: { type: "mrkdwn", text: "2-m-m" },
            },
          ],
        },
      },
      {
        type: "input",
        block_id: "3",
        label: { type: "plain_text", text: "Static Select" },
        element: {
          type: "radio_buttons",
          options: [
            {
              text: { type: "plain_text", text: "3-p-p" },
              description: { type: "plain_text", text: "3-p-p" },
            },
            {
              text: { type: "mrkdwn", text: "3-m-p" },
              description: { type: "plain_text", text: "3-m-p" },
            },
          ],
        },
      },
    ];
    assert.isTrue(blocks.length > 0);
  });

  test("parse markdown blocks", async () => {
    const block: MarkdownBlock = {
      type: "markdown",
      text: "**Lots of information here!!**",
    };
    const blocks: AnyMessageBlock[] = [block];
    const modalBlocks: AnyModalBlock[] = [block];
    assert.equal(blocks.length, 1);
    assert.equal(modalBlocks.length, 1);
  });

  test("parse alert blocks", async () => {
    const blocks: AlertBlock[] = [
      {
        type: "alert",
        text: { type: "mrkdwn", text: "Heads up!" },
      },
      {
        type: "alert",
        block_id: "a1",
        text: { type: "plain_text", text: "Something went wrong" },
        level: "error",
      },
      {
        type: "alert",
        text: { type: "mrkdwn", text: "FYI" },
        level: "info",
      },
      {
        type: "alert",
        text: { type: "mrkdwn", text: "Be careful" },
        level: "warning",
      },
      {
        type: "alert",
        text: { type: "mrkdwn", text: "Nice!" },
        level: "success",
      },
    ];
    const messageBlocks: AnyMessageBlock[] = blocks;
    assert.equal(messageBlocks.length, 5);
  });

  test("parse card blocks", async () => {
    const block: CardBlock = {
      type: "card",
      icon: {
        type: "image",
        image_url: "https://picsum.photos/36/36",
        alt_text: "Icon",
      },
      title: { type: "mrkdwn", text: "Lumon Industries" },
      subtitle: { type: "mrkdwn", text: "Committed to work-life balance" },
      hero_image: {
        type: "image",
        image_url: "https://picsum.photos/400/300",
        alt_text: "Sample hero image",
      },
      body: { type: "mrkdwn", text: "Please enjoy each card equally." },
      subtext: { type: "plain_text", text: "12 people accepted" },
      actions: [
        {
          type: "button",
          text: { type: "plain_text", text: "Action Button" },
          action_id: "button_action",
        },
      ],
    };
    const slackIconBlock: CardBlock = {
      type: "card",
      slack_icon: { type: "icon", name: "calendar" },
      title: { type: "plain_text", text: "Music Dance Experience" },
    };
    const messageBlocks: AnyMessageBlock[] = [block, slackIconBlock];
    assert.equal(messageBlocks.length, 2);
    assert.equal(block.actions?.length, 1);
  });

  test("parse carousel blocks", async () => {
    const block: CarouselBlock = {
      type: "carousel",
      elements: [
        {
          type: "card",
          title: { type: "plain_text", text: "First card" },
          body: { type: "mrkdwn", text: "Body 1" },
        },
        {
          type: "card",
          title: { type: "plain_text", text: "Second card" },
          body: { type: "mrkdwn", text: "Body 2" },
        },
      ],
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(block.elements.length, 2);
  });

  test("parse task_card blocks", async () => {
    const block: TaskCardBlock = {
      type: "task_card",
      task_id: "task-1",
      title: "Investigate failure",
      status: "in_progress",
      details: {
        type: "rich_text",
        elements: [
          {
            type: "rich_text_section",
            elements: [{ type: "text", text: "Looking into the logs" }],
          },
        ],
      },
      output: {
        type: "rich_text",
        elements: [
          {
            type: "rich_text_section",
            elements: [{ type: "text", text: "Found a stack trace" }],
          },
        ],
      },
      sources: [{ type: "url", url: "https://example.com/", text: "Reference" }],
      icon: { type: "icon", name: "search" },
      hide_title: false,
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(block.sources?.length, 1);
    assert.equal(block.sources?.[0].type, "url");
  });

  test("parse plan blocks", async () => {
    const block: PlanBlock = {
      type: "plan",
      title: { type: "plain_text", text: "Release plan" },
      tasks: [
        {
          type: "task_card",
          task_id: "t1",
          title: "Run tests",
          status: "complete",
        },
        {
          type: "task_card",
          task_id: "t2",
          title: "Deploy",
          status: "pending",
        },
      ],
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(block.tasks?.length, 2);
  });

  test("parse table blocks", async () => {
    const block: TableBlock = {
      type: "table",
      rows: [
        [
          { type: "raw_text", text: "Name" },
          { type: "raw_text", text: "Score" },
        ],
        [
          { type: "raw_text", text: "Alice" },
          {
            type: "rich_text",
            elements: [
              {
                type: "rich_text_section",
                elements: [{ type: "text", text: "100", style: { bold: true } }],
              },
            ],
          },
        ],
        [
          { type: "raw_text", text: "Bob" },
          { type: "raw_number", value: 1200000, text: "1.2M" },
        ],
      ],
      column_settings: [{ align: "left", is_wrapped: false }, { align: "right" }],
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(block.rows.length, 3);
    assert.equal(block.column_settings?.length, 2);
    const amount = block.rows[2][1];
    if (amount.type === "raw_number") {
      assert.equal(amount.value, 1200000);
    }
  });

  test("parse data visualization blocks", async () => {
    const blocks: DataVisualizationBlock[] = [
      {
        type: "data_visualization",
        block_id: "viz-line-multi",
        title: "Weekly active users by platform",
        chart: {
          type: "line",
          series: [
            {
              name: "Desktop",
              data: [
                { label: "Mon", value: 800 },
                { label: "Tue", value: 920 },
              ],
            },
            {
              name: "Mobile",
              data: [
                { label: "Mon", value: 400 },
                { label: "Tue", value: 530 },
              ],
            },
          ],
          axis_config: {
            categories: ["Mon", "Tue"],
            x_label: "Day",
            y_label: "Users",
          },
        },
      },
      {
        type: "data_visualization",
        block_id: "viz-bar-negative",
        title: "Net headcount change",
        chart: {
          type: "bar",
          series: [
            {
              name: "Delta",
              data: [
                { label: "Mon", value: 4 },
                { label: "Tue", value: -2 },
              ],
            },
          ],
          axis_config: { x_label: "Day", y_label: "People (delta)" },
        },
      },
      {
        type: "data_visualization",
        title: "Concurrent users by platform",
        chart: {
          type: "area",
          series: [
            {
              name: "Desktop",
              data: [{ label: "Mon", value: 2800 }],
            },
          ],
        },
      },
      {
        type: "data_visualization",
        block_id: "viz-pie-multi",
        title: "Plan distribution by tier",
        chart: {
          type: "pie",
          segments: [
            { label: "Free", value: 4200 },
            { label: "Pro", value: 2300 },
            { label: "Enterprise", value: 480 },
          ],
        },
      },
    ];
    const messageBlocks: AnyMessageBlock[] = blocks;
    assert.equal(messageBlocks.length, 4);
    assert.equal(blocks[0].chart.type, "line");
    const pie = blocks[3].chart;
    if (pie.type === "pie") {
      assert.equal(pie.segments.length, 3);
    }
  });

  test("parse container blocks", async () => {
    const block: ContainerBlock = {
      type: "container",
      block_id: "container-1",
      title: { type: "plain_text", text: "Deployment summary" },
      subtitle: { type: "mrkdwn", text: "*3* services updated" },
      icon: { type: "image", image_url: "https://example.com/icon.png", alt_text: "icon" },
      width: "wide",
      is_collapsible: true,
      default_collapsed: false,
      child_blocks: [
        { type: "header", text: { type: "plain_text", text: "Services" } },
        { type: "divider" },
        { type: "section", text: { type: "mrkdwn", text: "All green ✅" } },
      ],
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(block.width, "wide");
    assert.equal(block.child_blocks.length, 3);
  });

  test("parse data table blocks", async () => {
    const block: DataTableBlock = {
      type: "data_table",
      block_id: "data-table-1",
      caption: "Open deals",
      page_size: 10,
      row_header_column_index: 0,
      rows: [
        [
          { type: "raw_text", text: "Deal" },
          { type: "raw_text", text: "Amount" },
          { type: "raw_text", text: "Stage" },
          { type: "raw_text", text: "Action" },
        ],
        [
          { type: "raw_text", text: "Acme Expansion" },
          { type: "raw_number", value: 1200000, text: "$1.2M" },
          {
            type: "rich_text",
            elements: [
              {
                type: "rich_text_section",
                elements: [{ type: "text", text: "Negotiation", style: { bold: true } }],
              },
            ],
          },
          {
            type: "action_cell",
            element: {
              type: "button",
              text: { type: "plain_text", text: "Mark done" },
              action_id: "mark_done",
              value: "deal_123",
            },
            fallback: { type: "raw_text", text: "Open" },
          },
        ],
      ],
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    const homeTabBlocks: AnyHomeTabBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(homeTabBlocks.length, 1);
    assert.equal(block.rows.length, 2);
    const amount = block.rows[1][1];
    if (amount.type === "raw_number") {
      assert.equal(amount.value, 1200000);
    }
  });

  test("parse layout blocks", async () => {
    const block: LayoutBlock = {
      type: "layout",
      block_id: "deal_summary_layout",
      label: "Deal summary",
      is_label_visible: true,
      grid_lines: "rows",
      rows: [
        {
          items: [
            { block: { type: "section", text: { type: "mrkdwn", text: "*Stage*\nNegotiation" } } },
            { block: { type: "section", text: { type: "mrkdwn", text: "*Amount*\n$125,000" } }, width: "narrow" },
          ],
        },
        {
          items: [
            {
              width: "wide",
              horizontal_alignment: "end",
              block: {
                type: "actions",
                elements: [{ type: "button", text: { type: "plain_text", text: "Update Stage" }, style: "primary" }],
              },
            },
          ],
        },
        {
          items: [
            {
              block: {
                type: "container",
                title: { type: "plain_text", text: "Details" },
                child_blocks: [
                  {
                    type: "layout",
                    label: "Nested",
                    rows: [{ items: [{ block: { type: "divider" } }] }],
                  },
                ],
              },
            },
          ],
        },
      ],
      fallback: [{ type: "section", text: { type: "mrkdwn", text: "*Stage*: Negotiation, *Amount*: $125,000" } }],
    };
    const messageBlocks: AnyMessageBlock[] = [block];
    const modalBlocks: AnyModalBlock[] = [block];
    const homeTabBlocks: AnyHomeTabBlock[] = [block];
    assert.equal(messageBlocks.length, 1);
    assert.equal(modalBlocks.length, 1);
    assert.equal(homeTabBlocks.length, 1);
    assert.equal(block.rows.length, 3);
    assert.equal(block.rows[0].items[1].width, "narrow");
  });

  test("parse auth provider blocks", async () => {
    const block: AuthProviderBlock = {
      type: "auth_provider",
      block_id: "acme-auth",
      value: "acme",
      name: { type: "plain_text", text: "Acme" },
      is_connected: true,
      description: { type: "plain_text", text: "Lets the app read your Acme projects" },
      icon_url: "https://acme.example.com/icon.png",
      auth_url: "https://acme.example.com/oauth",
      disconnect_url: "https://acme.example.com/disconnect",
      connected_identity: { type: "plain_text", text: "jane@example.com" },
      connected_context: { type: "plain_text", text: "Acme Corp" },
      accessory: {
        type: "overflow",
        action_id: "acme-menu",
        options: [{ text: { type: "plain_text", text: "Disconnect" }, value: "disconnect" }],
      },
      fallback: [{ type: "section", text: { type: "mrkdwn", text: "Connected to Acme" } }],
    };
    const homeTabBlocks: AnyHomeTabBlock[] = [block];
    assert.equal(homeTabBlocks.length, 1);
    assert.equal(block.is_connected, true);
  });

  test("parse question blocks", async () => {
    const block: QuestionBlock = {
      type: "question",
      block_id: "deploy_questions",
      questions: [
        {
          question: "Where should I deploy this build?",
          header: "Environment",
          options: [
            { label: "Staging", description: "Deploy to staging first", preview: "slack deploy --env staging" },
            { label: "Production" },
          ],
        },
        {
          question: "Which checks should I run?",
          header: "Checks",
          multi_select: true,
          options: [{ label: "Unit tests" }, { label: "Smoke tests" }],
        },
      ],
    };
    const submitted: QuestionBlock = {
      ...block,
      submitted: true,
      answered_by: "U12345678",
      answers: [
        { question: "Where should I deploy this build?", header: "Environment", answer: "Staging", selected_options: ["Staging"] },
        { question: "Which checks should I run?", header: "Checks", answer: "Other: Lint", other_text: "Lint" },
      ],
      fallback: [{ type: "section", text: { type: "mrkdwn", text: "Environment: Staging" } }],
    };
    const messageBlocks: AnyMessageBlock[] = [block, submitted];
    assert.equal(messageBlocks.length, 2);
    assert.equal(block.questions[1].multi_select, true);
    assert.equal(submitted.answers?.length, 2);
  });

  test("button supports agent prompt and visibility fields", async () => {
    const button: Button = {
      type: "button",
      text: { type: "plain_text", text: "Summarize" },
      action_id: "summarize",
      agent_prompt: "Summarize this thread",
      agent_prompt_display: "Summarize",
      visible_to_user_ids: ["U12345"],
    };
    assert.equal(button.visible_to_user_ids?.length, 1);
  });

  test("section block supports expand", async () => {
    const block: SectionBlock = {
      type: "section",
      text: { type: "mrkdwn", text: "long content..." },
      expand: true,
    };
    assert.equal(block.expand, true);
  });

  test("parse context actions blocks", async () => {
    const block: ContextActionsBlock = {
      type: "context_actions",
      block_id: "block1",
      elements: [
        {
          type: "feedback_buttons",
          action_id: "feedback_1",
          positive_button: {
            text: { type: "plain_text", text: "\ud83d\udc4d" },
            value: "positive",
          },
          negative_button: {
            text: { type: "plain_text", text: "\ud83d\udc4e" },
            value: "negative",
          },
        },
        {
          type: "icon_button",
          action_id: "delete_1",
          icon: "trash",
          text: { type: "plain_text", text: "Delete" },
          value: "delete_item",
        },
      ],
    };
    assert.equal(block.elements.length, 2);

    // Verify context_actions works in AnyMessageBlock
    const blocks: AnyMessageBlock[] = [block];
    assert.equal(blocks.length, 1);
  });

  describe("parse rich text block elements", async () => {
    test("pattern 1", async () => {
      const elements: AnyRichTextBlockElement[] = [
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "This is my friend " },
            { type: "user", user_id: "U060JP64TQF" },
            { type: "text", text: "." },
          ],
        },
        {
          type: "rich_text_section",
          elements: [
            {
              type: "text",
              text: "This is a rich text section with regular text. ",
            },
            { type: "text", text: "This is bold", style: { bold: true } },
            { type: "text", text: ". " },
            { type: "text", text: "This is italics.", style: { italic: true } },
            { type: "text", text: " ", style: { bold: true, italic: true } },
            {
              type: "text",
              text: "This is strikethrough.",
              style: { strike: true },
            },
            { type: "text", text: " " },
            { type: "text", text: "This is code.", style: { code: true } },
            { type: "text", text: "\n\n" },
          ],
        },
        {
          type: "rich_text_list",
          elements: [
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "This is an" }],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "ordered" }],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "list" }],
            },
          ],
          style: "ordered",
          indent: 0,
          border: 0,
        },
        { type: "rich_text_section", elements: [{ type: "text", text: "\n" }] },
        {
          type: "rich_text_list",
          elements: [
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "This is an" }],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "unordered" }],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "list" }],
            },
          ],
          style: "bullet",
          indent: 0,
          border: 0,
        },
        {
          type: "rich_text_section",
          elements: [{ type: "text", text: "\n" }],
        },
        {
          type: "rich_text_quote",
          elements: [{ type: "text", text: "This is a \ntext quote" }],
        },
        {
          type: "rich_text_section",
          elements: [{ type: "text", text: "\n" }],
        },
        {
          type: "rich_text_preformatted",
          elements: [{ type: "text", text: "This is a\nmulti-line \ncode block" }],
          border: 0,
        },
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "\nThis is a " },
            { type: "link", url: "https://www.google.com/", text: "link" },
            { type: "text", text: " to google.\n\n" },
          ],
        },
        {
          type: "rich_text_list",
          elements: [
            {
              type: "rich_text_section",
              elements: [
                {
                  type: "text",
                  text: "We should also support nested styling like this bolded text",
                  style: { bold: true },
                },
              ],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "in an unordered list", style: { bold: true } }],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "on a text quote.", style: { bold: true } }],
            },
          ],
          style: "bullet",
          indent: 0,
          border: 1,
        },
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "Or this " },
            { type: "text", text: "bolded", style: { bold: true, code: true } },
            { type: "text", text: " code", style: { code: true } },
            { type: "text", text: ".\n\n\n\nAnd preserve whitespace/newlines?" },
          ],
        },
      ];
      assert.isTrue(elements.length > 0);
    });

    test("pattern 2", async () => {
      const elements: AnyRichTextBlockElement[] = [
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "This is my friend " },
            { type: "user", user_id: "U060JP64TQF" },
            { type: "text", text: "." },
          ],
        },
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "This is a rich text section with regular text. " },
            { type: "text", text: "This is bold", style: { bold: true } },
            { type: "text", text: ". " },
            { type: "text", text: "This is italics.", style: { italic: true } },
            { type: "text", text: " ", style: { bold: true, italic: true } },
            { type: "text", text: "This is strikethrough.", style: { strike: true } },
            { type: "text", text: " " },
            { type: "text", text: "This is code.", style: { code: true } },
            { type: "text", text: "\n\n" },
          ],
        },
        {
          type: "rich_text_list",
          elements: [
            { type: "rich_text_section", elements: [{ type: "text", text: "This is an" }] },
            { type: "rich_text_section", elements: [{ type: "text", text: "ordered" }] },
            { type: "rich_text_section", elements: [{ type: "text", text: "list" }] },
          ],
          style: "ordered",
          indent: 0,
          border: 0,
        },
        { type: "rich_text_section", elements: [{ type: "text", text: "\n" }] },
        {
          type: "rich_text_list",
          elements: [
            { type: "rich_text_section", elements: [{ type: "text", text: "This is an" }] },
            { type: "rich_text_section", elements: [{ type: "text", text: "unordered" }] },
            { type: "rich_text_section", elements: [{ type: "text", text: "list" }] },
          ],
          style: "bullet",
          indent: 0,
          border: 0,
        },
        { type: "rich_text_section", elements: [{ type: "text", text: "\n" }] },
        { type: "rich_text_quote", elements: [{ type: "text", text: "This is a \ntext quote" }] },
        { type: "rich_text_section", elements: [{ type: "text", text: "\n" }] },
        {
          type: "rich_text_preformatted",
          elements: [{ type: "text", text: "This is a\nmulti-line \ncode block" }],
          border: 0,
        },
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "\nThis is a " },
            { type: "link", url: "https://www.google.com/", text: "link" },
            { type: "text", text: " to google.\n\n" },
          ],
        },
        {
          type: "rich_text_list",
          elements: [
            {
              type: "rich_text_section",
              elements: [
                {
                  type: "text",
                  text: "We should also support nested styling like this bolded text",
                  style: { bold: true },
                },
              ],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "in an unordered list", style: { bold: true } }],
            },
            {
              type: "rich_text_section",
              elements: [{ type: "text", text: "on a text quote.", style: { bold: true } }],
            },
          ],
          style: "bullet",
          indent: 0,
          border: 1,
        },
        {
          type: "rich_text_section",
          elements: [
            { type: "text", text: "Or this " },
            { type: "text", text: "bolded", style: { bold: true, code: true } },
            { type: "text", text: " code", style: { code: true } },
            { type: "text", text: ".\n\n\n\nAnd preserve whitespace/newlines?" },
          ],
        },
      ];
      assert.isTrue(elements.length > 0);
    });
  });
});
