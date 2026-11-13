export type FormSetting = {
  controllerName: string;
  fieldName: string;
  defaultValue: string | null;
  display: boolean;
  sequence: number;
};

export type FormSettingItemRequest = Omit<FormSetting, "controllerName">;

export type FormSettingSaveRequest = {
  controllerName: string;
  copyToUser: string | null;
  settings: FormSettingItemRequest[];
};
