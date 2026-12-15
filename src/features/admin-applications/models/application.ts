export interface AdminApplication {
  applicationCode: string;
  name: string;
  description?: string;
  packageName: string;
  enabled: boolean;
  created: string;
  updated: string;
}

export interface AdminApplicationCreateDTO {
  applicationCode: string;
  name: string;
  description?: string;
  packageName: string;
}

export interface AdminApplicationUpdateDTO {
  name?: string;
  description?: string;
  enabled?: boolean;
}

export interface AdminApplicationFilterDTO {
  name?: string;
  enabled?: boolean;
  packageName?: string;
}
