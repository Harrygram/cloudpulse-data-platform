
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET_NAME = "cloudpulse-data-lake-2026";
const HEALTH_SNAPSHOT_KEY = "health/health.json";

export async function GET() {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (!region || !accessKeyId || !secretAccessKey) {
        return NextResponse.json(
            { error: "AWS configuration is incomplete." },
            { status: 500 }
        );
    }

    const client = new S3Client({
        region,
        credentials: {
            accessKeyId,
            secretAccessKey,
        },
    });

    try {
        const response = await client.send(
            new GetObjectCommand({
                Bucket: BUCKET_NAME,
                Key: HEALTH_SNAPSHOT_KEY,
            })
        );

        if (!response.Body) {
            return NextResponse.json(
                { error: "Health snapshot is unavailable." },
                { status: 503 }
            );
        }

        const rawData = await response.Body.transformToString();
        const healthReport = JSON.parse(rawData);

        return NextResponse.json(healthReport, {
            headers: {
                "Cache-Control": "no-store, max-age=0",
            },
        });
    } catch {
        return NextResponse.json(
            { error: "Health status is temporarily unavailable." },
            { status: 503 }
        );
    } finally {
        client.destroy();
    }
}
