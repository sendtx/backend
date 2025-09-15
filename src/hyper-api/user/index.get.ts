import { requireAuth } from '../../libs/http/plugins/auth.js';
import { hyperApi } from '../../libs/http.js';

export default hyperApi
	.module()
	.use(requireAuth)
	.action((request) => {
		return {
			user_id: request.user.user_id,
			name: request.user.name,
			email: request.user.email,
		};
	});
