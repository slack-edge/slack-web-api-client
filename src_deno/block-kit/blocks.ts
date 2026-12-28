import type {
  AnyMultiSelectElement,
  AnySelectElement,
  Button,
  Checkboxes,
  Datepicker,
  DateTimepicker,
  EmailInput,
  FeedbackButtons,
  FileInput,
  IconButton,
  ImageElement,
  NumberInput,
  Overflow,
  PlainTextInput,
  RadioButtons,
  RichTextInput,
  Timepicker,
  URLInput,
  UrlSource,
  WorkflowButton,
} from "./block-elements.ts";
import type { RichTextBlock } from "./rich-text-block.ts";
import type { AnySlackFile } from "./slack-files.ts";
import type { AnyTextField, PlainTextField } from "./text-fields.ts";

// -----------------------------
// Basic types
// -----------------------------

export type AnyBlockType =
  | "image"
  | "context"
  | "context_actions"
  | "actions"
  | "divider"
  | "section"
  | "input"
  | "file"
  | "header"
  | "video"
  | "rich_text"
  | "markdown"
  | "alert"
  | "card"
  | "carousel"
  | "plan"
  | "table"
  | "task_card"
  | "data_visualization"
  | "container"
  | "data_table"
  | "layout"
  | "auth_provider"
  | "question";

export interface Block<T extends AnyBlockType = AnyBlockType> {
  type: T;
  block_id?: string;
}

// -----------------------------
// Union types
// -----------------------------

export declare type AnyMessageBlock =
  | ActionsBlock
  | ContextBlock
  | ContextActionsBlock
  | DividerBlock
  | FileBlock
  | HeaderBlock
  | ImageBlock
  | MessageInputBlock
  | SectionBlock
  | VideoBlock
  | RichTextBlock
  | MarkdownBlock
  | AlertBlock
  | CardBlock
  | CarouselBlock
  | PlanBlock
  | TableBlock
  | TaskCardBlock
  | DataVisualizationBlock
  | ContainerBlock
  | DataTableBlock
  | LayoutBlock
  | QuestionBlock;

export declare type AnyModalBlock =
  | ActionsBlock
  | ContextBlock
  | ContextActionsBlock
  | DividerBlock
  | HeaderBlock
  | ImageBlock
  | ViewInputBlock
  | SectionBlock
  | VideoBlock
  | RichTextBlock
  | MarkdownBlock
  | LayoutBlock;

export declare type AnyHomeTabBlock =
  | ActionsBlock
  | ContextBlock
  | ContextActionsBlock
  | DividerBlock
  | HeaderBlock
  | ImageBlock
  | ViewInputBlock
  | SectionBlock
  | VideoBlock
  | RichTextBlock
  | MarkdownBlock
  | DataTableBlock
  | LayoutBlock
  | AuthProviderBlock;

// -----------------------------
// Blocks
// -----------------------------

export interface ActionsBlock extends Block<"actions"> {
  type: "actions";
  elements: (
    | Button
    | WorkflowButton
    | Overflow
    | Datepicker
    | Timepicker
    | DateTimepicker
    | AnySelectElement
    | AnyMultiSelectElement
    | RadioButtons
    | Checkboxes
  )[];
}

export interface ContextBlock extends Block<"context"> {
  type: "context";
  elements: (ImageElement | AnyTextField)[];
}

export interface ContextActionsBlock extends Block<"context_actions"> {
  type: "context_actions";
  elements: (FeedbackButtons | IconButton)[];
}

export interface DividerBlock extends Block<"divider"> {
  type: "divider";
}

export interface FileBlock extends Block<"file"> {
  type: "file";
  source: string;
  external_id: string;
}

export interface HeaderBlock extends Block<"header"> {
  type: "header";
  text: PlainTextField;
}

export interface PublicImageBlock extends Block<"image"> {
  type: "image";
  image_url: string;
  alt_text: string;
  title?: PlainTextField;
}
export interface SlackFileImageBlock extends Block<"image"> {
  type: "image";
  slack_file: AnySlackFile;
  alt_text: string;
  title?: PlainTextField;
}
export type ImageBlock = PublicImageBlock | SlackFileImageBlock;

export interface MessageInputBlock extends Block<"input"> {
  type: "input";
  label: PlainTextField;
  hint?: PlainTextField;
  optional?: boolean;
  element:
    | AnySelectElement
    | AnyMultiSelectElement
    | Datepicker
    | Timepicker
    | DateTimepicker
    | PlainTextInput
    | URLInput
    | EmailInput
    | NumberInput
    | RadioButtons
    | Checkboxes;
  dispatch_action?: boolean;
}

export interface ViewInputBlock extends Block<"input"> {
  type: "input";
  label: PlainTextField;
  hint?: PlainTextField;
  optional?: boolean;
  element:
    | AnySelectElement
    | AnyMultiSelectElement
    | Datepicker
    | Timepicker
    | DateTimepicker
    | RichTextInput
    | PlainTextInput
    | URLInput
    | EmailInput
    | NumberInput
    | FileInput
    | RadioButtons
    | Checkboxes;
  dispatch_action?: boolean;
}

export interface SectionBlock extends Block<"section"> {
  type: "section";
  text?: AnyTextField;
  fields?: AnyTextField[];
  accessory?:
    | ImageElement
    | Button
    | WorkflowButton
    | Overflow
    | Datepicker
    | Timepicker
    | AnySelectElement
    | AnyMultiSelectElement
    | RadioButtons
    | Checkboxes;
  expand?: boolean;
}

export interface VideoBlock extends Block<"video"> {
  type: "video";
  video_url: string;
  thumbnail_url: string;
  alt_text: string;
  title: PlainTextField;
  title_url?: string;
  author_name?: string;
  provider_name?: string;
  provider_icon_url?: string;
  description?: PlainTextField;
}

// https://docs.slack.dev/reference/block-kit/blocks/markdown-block
export interface MarkdownBlock extends Block<"markdown"> {
  type: "markdown";
  text: string;
}

// https://docs.slack.dev/reference/block-kit/blocks/alert-block
export interface AlertBlock extends Block<"alert"> {
  type: "alert";
  text: AnyTextField;
  level?: "default" | "info" | "warning" | "error" | "success";
}

// https://docs.slack.dev/reference/block-kit/blocks/card-block
export interface CardBlock extends Block<"card"> {
  type: "card";
  hero_image?: ImageElement;
  /** Shown next to the title. Use either `icon` or `slack_icon`, not both. */
  icon?: ImageElement;
  /** One of Slack's built-in icons, shown in the same place as `icon`. */
  slack_icon?: SlackIcon;
  title?: AnyTextField;
  subtitle?: AnyTextField;
  body?: AnyTextField;
  /** Shown below the body. 200 characters at most. */
  subtext?: AnyTextField;
  /** 3 buttons at most. */
  actions?: Button[];
}

// https://docs.slack.dev/reference/block-kit/blocks/carousel-block
export interface CarouselBlock extends Block<"carousel"> {
  type: "carousel";
  elements: CardBlock[];
}

// https://docs.slack.dev/reference/block-kit/blocks/plan-block
export interface PlanBlock extends Block<"plan"> {
  type: "plan";
  title: PlainTextField;
  tasks?: TaskCardBlock[];
}

// https://docs.slack.dev/reference/block-kit/blocks/table-block
export interface TableRawTextCell {
  type: "raw_text";
  text: string;
}
export interface TableRawNumberCell {
  type: "raw_number";
  value: number;
  text?: string;
}
export type TableCell = TableRawTextCell | TableRawNumberCell | RichTextBlock;
export interface TableColumnSetting {
  align?: "left" | "center" | "right";
  is_wrapped?: boolean;
}
export interface TableBlock extends Block<"table"> {
  type: "table";
  rows: TableCell[][];
  column_settings?: TableColumnSetting[];
}

// https://docs.slack.dev/reference/block-kit/blocks/data-table-block
export type DataTableRawNumberCell = TableRawNumberCell;
export interface DataTableActionCell {
  type: "action_cell";
  element: Button;
  fallback?: TableRawTextCell | DataTableRawNumberCell;
}
export type DataTableCell =
  | TableRawTextCell
  | DataTableRawNumberCell
  | DataTableActionCell
  | RichTextBlock;
export interface DataTableBlock extends Block<"data_table"> {
  type: "data_table";
  caption: string;
  rows: DataTableCell[][];
  page_size?: number;
  row_header_column_index?: number;
}

// https://docs.slack.dev/reference/block-kit/composition-objects/slack-icon-object
export interface SlackIcon {
  type: "icon";
  name: string;
}

// https://docs.slack.dev/reference/block-kit/blocks/task-card-block
export interface TaskCardBlock extends Block<"task_card"> {
  type: "task_card";
  task_id: string;
  title: string;
  details?: RichTextBlock;
  output?: RichTextBlock;
  sources?: UrlSource[];
  status?: "pending" | "in_progress" | "complete" | "error";
  icon?: SlackIcon;
  hide_title?: boolean;
}

// https://docs.slack.dev/reference/block-kit/blocks/data-visualization-block
export interface DataVisualizationDataPoint {
  label: string;
  value: number;
}
export interface DataVisualizationSeries {
  name: string;
  data: DataVisualizationDataPoint[];
}
export interface DataVisualizationAxisConfig {
  categories?: string[];
  x_label?: string;
  y_label?: string;
}
// Used by line, bar, and area charts
export interface DataVisualizationSeriesChart {
  type: "line" | "bar" | "area";
  series: DataVisualizationSeries[];
  axis_config?: DataVisualizationAxisConfig;
}
export interface DataVisualizationPieChart {
  type: "pie";
  segments: DataVisualizationDataPoint[];
}
export type DataVisualizationChart =
  | DataVisualizationSeriesChart
  | DataVisualizationPieChart;
export interface DataVisualizationBlock extends Block<"data_visualization"> {
  type: "data_visualization";
  title: string;
  chart: DataVisualizationChart;
}

// https://docs.slack.dev/reference/block-kit/blocks/container-block
export type ContainerChildBlock =
  | ActionsBlock
  | ContextBlock
  | DividerBlock
  | FileBlock
  | HeaderBlock
  | ImageBlock
  | MessageInputBlock
  | RichTextBlock
  | SectionBlock
  | TableBlock
  | VideoBlock
  | LayoutBlock;
export interface ContainerBlock extends Block<"container"> {
  type: "container";
  // must supply one of (if both are set, `rich_text_title` takes precedence):
  title?: PlainTextField;
  rich_text_title?: RichTextBlock;
  child_blocks: ContainerChildBlock[];
  subtitle?: AnyTextField;
  icon?: ImageElement;
  width?: "narrow" | "standard" | "wide" | "full";
  is_collapsible?: boolean;
  default_collapsed?: boolean;
  has_header_divider?: boolean; // applies only when the container is not collapsible
}

// Blocks allowed in `fallback`, rendered by clients that do not support the parent block
export type FallbackBlock =
  | ContextBlock
  | DividerBlock
  | HeaderBlock
  | ImageBlock
  | RichTextBlock
  | SectionBlock
  | TableBlock
  | VideoBlock;

// https://docs.slack.dev/reference/block-kit/blocks/layout-block
export type LayoutItemBlock =
  | ActionsBlock
  | AlertBlock
  | CardBlock
  | CarouselBlock
  | ContainerBlock
  | ContextBlock
  | DataTableBlock
  | DataVisualizationBlock
  | DividerBlock
  | FileBlock
  | HeaderBlock
  | ImageBlock
  | ViewInputBlock
  | RichTextBlock
  | SectionBlock
  | TableBlock
  | VideoBlock;
export interface LayoutItem {
  block: LayoutItemBlock;
  width?: "narrow" | "standard" | "wide";
  horizontal_alignment?: "start" | "center" | "end";
}
export interface LayoutRow {
  items: LayoutItem[];
}
export interface LayoutBlock extends Block<"layout"> {
  type: "layout";
  label: string;
  rows: LayoutRow[];
  is_label_visible?: boolean;
  grid_lines?: "none" | "rows" | "outer";
  fallback?: FallbackBlock[];
}

// Not yet on docs.slack.dev; fields follow the Java and Python SDKs
export interface AuthProviderBlock extends Block<"auth_provider"> {
  type: "auth_provider";
  value: string;
  name: PlainTextField;
  is_connected: boolean;
  description?: PlainTextField;
  icon_url?: string;
  auth_url?: string;
  disconnect_url?: string;
  connected_identity?: PlainTextField;
  connected_context?: PlainTextField;
  accessory?: Overflow;
  fallback?: FallbackBlock[];
}

// https://docs.slack.dev/reference/block-kit/blocks/question-block
export interface QuestionOption {
  label: string;
  description?: string;
  preview?: string;
}
export interface Question {
  question: string;
  header: string;
  options: QuestionOption[];
  multi_select?: boolean;
}
export interface QuestionAnswer {
  question: string;
  answer: string;
  header?: string;
  selected_options?: string[];
  other_text?: string;
}
// Slack sets `submitted`, `answers`, `answered_by` and `fallback`. Send `submitted` and `answers` back unchanged in chat.update.
export interface QuestionBlock extends Block<"question"> {
  type: "question";
  questions: Question[];
  submitted?: boolean;
  answers?: QuestionAnswer[];
  answered_by?: string;
  fallback?: FallbackBlock[];
}
