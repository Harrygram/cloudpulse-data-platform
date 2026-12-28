
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Local development only until proper authentication is implemented.
export async function POST() {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
        { error: "AWS health checks are disabled in production." },
        { status: 403 }
        );
    }

    const region = process.env.AWS_REGION;
    const functionName = process.env.AWS_LAMBDA_FUNCTION_NAME;

    if (
        !region ||
        !functionName ||
        !process.env.AWS_ACCESS_KEY_ID ||
        !process.env.AWS_SECRET_ACCESS_KEY
    ) {
        return NextResponse.json(
        { error: "AWS configuration is incomplete." },
        { status: 500 }
        );
    }

    const client = new LambdaClient({ region });

    try {
        const response = await client.send(
        new InvokeCommand({
            FunctionName: functionName,
            InvocationType: "RequestResponse",
            Payload: new TextEncoder().encode(JSON.stringify({})),
        })
        );

        if (response.FunctionError) {
        return NextResponse.json(
            { error: "The AWS health checker encountered an error." },
            { status: 502 }
        );
        }

        const rawPayload = response.Payload
        ? new TextDecoder().decode(response.Payload)
        : "";

        if (!rawPayload) {
        return NextResponse.json(
            { error: "The health checker returned an empty response." },
            { status: 502 }
        );
        }

        const result = JSON.parse(rawPayload);

        const body =
        typeof result.body === "string"
            ? JSON.parse(result.body)
            : result.body ?? result;

        if (result.statusCode && result.statusCode >= 400) {
        return NextResponse.json(body, { status: 502 });
        }

        return NextResponse.json(body);
    } catch {
        return NextResponse.json(
        { error: "Unable to contact the AWS health checker." },
        { status: 502 }
        );
    }
}
