# CloudPulse AWS Infrastructure

## 1. Overview

CloudPulse integrates selected Gold-layer datasets with Amazon Web Services (AWS) to demonstrate cloud storage, serverless computing, access management and infrastructure monitoring.

The AWS integration focuses on checking the availability of the project's analytics-ready Parquet datasets stored in Amazon S3.

The integration consists of:

- Amazon S3 for cloud storage
- AWS Lambda for dataset availability checks
- AWS IAM for access control
- Amazon CloudWatch for Lambda logging
- AWS SDK for JavaScript for service integration
- Next.js API routes for backend communication
- A dedicated AWS Health dashboard for displaying results

The infrastructure is deployed in the AWS Asia Pacific (Sydney) region (`ap-southeast-2`).

## 2. AWS Architecture

```mermaid
flowchart TD
    A[Gold Parquet Datasets] --> B[Amazon S3]
    B --> C[AWS Lambda]
    D[Local Development IAM Identity] --> E[Next.js API Route]
    E --> C
    C --> F[Amazon CloudWatch Logs]
    C --> G[Health Check Response]
    G --> E
    E --> H[AWS Health Dashboard]
    
    I[Lambda Execution Role] --> C
    I --> B
```

The AWS integration operates separately from the local Python data-processing pipeline.

The pipeline generates the Gold datasets locally. Selected Gold outputs are then uploaded to S3 for the cloud monitoring component.

## 3. Amazon S3

Amazon S3 provides cloud object storage for the five primary Gold datasets.

**Bucket name:** `cloudpulse-data-lake-2026`

**Region:** `ap-southeast-2`

**Storage configuration:**

- Private bucket
- Block Public Access enabled
- Server-side encryption using Amazon S3-managed keys (SSE-S3)
- Bucket versioning disabled

### Stored Gold Datasets

| Dataset | S3 Object Key |
|---|---|
| Route Summary | `gold/route_summary/route_summary.parquet` |
| Stop Summary | `gold/stop_summary/stop_summary.parquet` |
| Hourly Frequency | `gold/route_hourly_frequency/route_hourly_frequency.parquet` |
| Daily Frequency | `gold/route_daily_frequency/route_daily_frequency.parquet` |
| Route Consistency | `gold/route_consistency/route_consistency.parquet` |

The Gold objects are organised using separate prefixes to make the storage structure easier to maintain.

The Lambda function checks the expected objects and retrieves their metadata.

## 4. AWS Lambda

CloudPulse uses an AWS Lambda function named:

`cloudpulse-gold-data-check`

**Runtime:** Python 3.14

**Handler:** `lambda_function.lambda_handler`

The Lambda function performs a serverless availability check against the Gold datasets stored in Amazon S3.

### Health Check Operations

The function:

1. Connects to the configured S3 bucket.
2. Checks the expected Gold dataset objects.
3. Identifies available and missing or inaccessible objects.
4. Retrieves object metadata, including storage sizes.
5. Calculates an overall health status.
6. Returns a structured response.

### Example Health Check Response

```json
{
  "project": "CloudPulse",
  "check_type": "Gold Dataset Availability",
  "bucket": "cloudpulse-data-lake-2026",
  "total_datasets": 5,
  "available_datasets": 5,
  "missing_or_error": 0,
  "overall_status": "HEALTHY"
}
```

The response is consumed by the Next.js backend and displayed on the AWS Health dashboard.

**Important:** This health check verifies S3 object availability and metadata. It does not validate the internal Parquet schemas or perform a full data-integrity check.

## 5. AWS IAM and Access Management

AWS IAM controls access between the Lambda function, S3 and the local development environment.

CloudPulse uses separate permissions for the Lambda execution role and the development identity.

### Lambda Execution Role

**Role:** `CloudPulseLambdaExecutionRole`

The role allows the Lambda function to access the required S3 objects and write execution logs.

Attached permissions include:

- `CloudPulseS3GoldReadOnly`
- `AWSLambdaBasicExecutionRole`

The custom S3 policy restricts access to the CloudPulse bucket and Gold dataset prefix.

The intended permissions include:

- `s3:ListBucket` scoped to the Gold prefix
- `s3:GetObject` scoped to `arn:aws:s3:::cloudpulse-data-lake-2026/gold/*`

The Lambda function does not require write access to the Gold datasets.

### Local Development Identity

The development IAM identity uses the customer-managed policy:

`CloudPulseHealthCheckInvokeOnly`

This policy grants:

`lambda:InvokeFunction`

The permission is restricted to the specific `cloudpulse-gold-data-check` Lambda function.

This separates permission to invoke the health check from the Lambda function's permission to read S3 objects.

## 6. Amazon CloudWatch

Amazon CloudWatch is used for Lambda execution logging.

The Lambda execution role includes `AWSLambdaBasicExecutionRole`, which provides the standard permissions needed to publish function logs.

CloudWatch supports:

- Reviewing Lambda execution logs
- Investigating failed invocations
- Inspecting execution behaviour
- Troubleshooting AWS integration issues

The current implementation uses CloudWatch logs for operational visibility. It does not include a custom CloudWatch dashboard or automated alerting configuration.

## 7. Next.js AWS Integration

The frontend communicates with AWS through a Next.js API route.

**API endpoint:**

`POST /api/aws-health`

The route uses the AWS SDK for JavaScript:

`@aws-sdk/client-lambda`

### Request Flow

1. The user accesses the AWS Health dashboard.
2. The frontend sends a POST request to the Next.js API route.
3. The API route invokes the Lambda function using the AWS SDK.
4. Lambda checks the expected S3 objects.
5. Lambda returns the health check response.
6. The API route forwards the result to the frontend.
7. The AWS Health dashboard displays the returned information.

AWS credentials are configured through environment variables and are not intended to be exposed to browser-side code.

### Development Configuration

The local development environment uses:

`frontend/.env.local`

Sensitive AWS credentials must remain outside version control.

The API route currently restricts access to local development and returns HTTP 403 when accessed in production until appropriate authentication and authorisation are implemented.

## 8. AWS Health Dashboard

The AWS Health dashboard provides a frontend view of the cloud storage integration.

Its current functionality includes:

- Overall health status
- Gold dataset availability
- Expected and available dataset counts
- Missing or inaccessible dataset information
- S3 object storage sizes
- Storage distribution visualisations

The dashboard provides a convenient interface for reviewing the results returned by the Lambda health check.

## 9. Security Considerations

CloudPulse follows several basic cloud security practices.

### Implemented Measures

- S3 Block Public Access is enabled.
- The S3 bucket is private.
- Server-side encryption is enabled.
- Lambda uses a dedicated execution role.
- S3 access is restricted to the required Gold objects.
- The development identity has permission to invoke only the designated Lambda function.
- AWS credentials are stored in local environment configuration rather than frontend source code.
- The AWS API route is restricted to local development pending production authentication.

### Further Security Improvements

Before a production deployment, the following improvements would be appropriate:

- Replace long-lived IAM access keys with short-lived credentials or an appropriate workload identity.
- Implement authentication and authorisation for the API route.
- Use AWS Secrets Manager or another suitable secure configuration mechanism where appropriate.
- Introduce automated secret scanning.
- Review IAM permissions periodically.
- Configure CloudWatch alarms and operational notifications.
- Consider S3 versioning and lifecycle policies.

## 10. Current Implementation Scope

The current AWS integration demonstrates cloud storage and serverless monitoring, but it is not a fully automated production data platform.

| Capability | Current Status |
|---|---|
| S3 Gold dataset storage | Implemented |
| Private S3 bucket | Implemented |
| Server-side encryption | Enabled |
| Lambda health checker | Implemented |
| Restricted IAM permissions | Implemented |
| CloudWatch execution logging | Implemented |
| Next.js API integration | Implemented for local development |
| AWS Health dashboard | Implemented |
| Automated scheduled health checks | Not implemented |
| Automatic local-to-S3 pipeline uploads | Not implemented |
| Production API authentication | Pending |
| Automated CloudWatch alerts | Not implemented |

The Lambda function is currently invoked manually through the local application integration. No EventBridge schedule, API Gateway deployment or Lambda Function URL has been configured.

## 11. Future Enhancements

Potential improvements include:

- Automating Gold dataset uploads to S3 after successful pipeline execution.
- Introducing EventBridge schedules for periodic health checks.
- Implementing production-ready authentication.
- Adding CloudWatch alarms and notifications.
- Expanding health checks to include Parquet schema and data-quality validation.
- Introducing infrastructure as code using AWS CDK or Terraform.
- Implementing automated deployment workflows through GitHub Actions.

## 12. Summary

The CloudPulse AWS integration demonstrates practical cloud engineering concepts through Amazon S3, AWS Lambda, IAM and CloudWatch.

By connecting a serverless health-check function to the Next.js dashboard, the project provides visibility into the availability and storage footprint of its analytics-ready datasets.

The implementation establishes a foundation for future improvements in automated data delivery, cloud monitoring, security and deployment.