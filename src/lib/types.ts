export interface EventSettings {
	submissions_open: boolean;
	closed_message: string;
	updated_at?: string;
}

export interface VisitorReview {
	id: string;
	visitor_name: string;
	overall_rating: number;
	staff_rating: number;
	service_rating: number;
	review_message: string;
	suggestions: string;
	created_at: string;
}

export interface ReviewStats {
	totalReviews: number;
	avgOverall: number;
	avgStaff: number;
	avgService: number;
}
