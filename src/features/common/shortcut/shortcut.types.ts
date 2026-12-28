export type Shortcut = {
  addToShortCutID: number;
  description: string | null;
  linkSite: string | null;
  controller: string | null;
  reportName: string | null;
  reportId: number | null;
  screenId: number | null;
  trnType: string | null;
  module: string | null;
  group: string | null;
  orderBy: number;
};

export type ShortcutCount = {
  count: number;
};

export type AddShortcutRequest = {
  description: string;
  controller: string;
  reportId?: number | null;
  screenId?: number | null;
  trnType?: string | null;
  reportName?: string | null;
  module?: string | null;
  group?: string | null;
};
