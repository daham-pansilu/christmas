export interface EventSettings {
	id: number;
	submissions_open: boolean;
	closed_message: string;
	updated_at: string;
}

export interface ReviewImage {
	id: string;
	review_id: string;
	storage_path: string;
	file_name: string;
	file_size: number;
	mime_type: string;
	created_at: string;
	signed_url?: string;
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
	review_images?: ReviewImage[];
}

export interface ReviewStats {
	totalReviews: number;
	avgOverall: number;
	avgStaff: number;
	avgService: number;
}
