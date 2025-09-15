import { HyperAPI } from '@hyperapi/core';
import { HyperAPIBunDriver } from '@hyperapi/driver-bun';
import { parseAuth } from './http/plugins/auth.js';

const driver = new HyperAPIBunDriver({
	port: 3000,
	path: '/v1',
});

export const hyperApi = new HyperAPI(
	driver,
	`${import.meta.dir}/../hyper-api`,
).onBeforeRouter(parseAuth);

process.on('SIGTERM', () => {
	driver.destroy();
	hyperApi.destroy();

	// eslint-disable-next-line n/no-process-exit
	process.exit(0);
});
