export interface IRes<T> {
  message: string;
  data: T;
}

export interface IPagedRes<T> extends IRes<T[]> {
  currentPage: number;
  totalPages: number;
  totalResults: number;
}

export interface IApiError {
  status: string;
  message: string;
}

export interface IListRes<T> extends IRes<T[]> {
  results: number;
}
