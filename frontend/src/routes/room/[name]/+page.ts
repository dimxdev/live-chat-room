import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = ({ params, url }) => {
	return {
		room: params.name,
		username: url.searchParams.get('user') || 'Anonymous',
	};
};
