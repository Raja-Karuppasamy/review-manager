import { Client } from '@upstash/qstash';

const client = new Client({ token: process.env.QSTASH_TOKEN! });

export async function qstashPublish({ endpoint, body, delay = 0 }: { endpoint: string; body: any; delay?: number }) {
  await client.publishJSON({
    url: `${process.env.APP_URL}${endpoint}`,
    body,
    delay,
  });
}
