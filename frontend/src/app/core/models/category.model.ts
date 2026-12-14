export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

export interface ICategoryNode {
  category: ICategory;
  subcategories: ICategory[];
}

export interface ICategoryData {
  name: string;
  parentId?: string;
}
