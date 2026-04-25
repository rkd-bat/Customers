export interface GeneralListRequest {
    sGeneralList: string;
    id?: number | string;
}

export interface GeneralListItem {
    value: number | string;
    label: string;
    extra?: number | string;
}