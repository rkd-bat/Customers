// src/menu/menu.types.ts
export type ScreenDto = {
  iIdScreen: number;
  sScreenName: string;
  sScreenPath: string; 
};

export type MenuItemDto = {
  iIdMenuItem: number;
  sTitle: string;
  iOrder: number;
  iLevelId: number;
  bIsActive: boolean;
  sIcon?: string | null;
  screen: ScreenDto | null;     
  children: MenuItemDto[];      
};
