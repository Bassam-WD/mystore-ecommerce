export interface ITestimonial {
  _id: string;
  user: { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface IAdminTestimonial {
  _id: string;
  user: { _id: string; name: string; email: string };
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface ITestimonialData {
  rating: number;
  comment: string;
}
