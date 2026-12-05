export interface EventSettings {
	submissions_open: boolean;
	closed_message: string;
	updated_at?: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface VisitorReview {
	id: string;
	visitor_name: string;
	overall_rating: number;
	staff_rating: number;
	service_rating: number;
	review_message: string;
	suggestions: string;
	photo_url?: string;
	status?: ReviewStatus;
	created_at: string;
}

export interface ReviewStats {
	totalReviews: number;
	avgOverall: number;
	avgStaff: number;
	avgService: number;
	totalPhotos?: number;
	fiveStarCount?: number;
	reviewsToday?: number;
	reviewsThisWeek?: number;
	ratingDistribution?: Record<1 | 2 | 3 | 4 | 5, number>;
}
