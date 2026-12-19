import * as cdk from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { SalahSlotsInfrastructureStack } from "../lib/SalahSlotsInfrastructure-stack";

describe("SalahSlotsInfrastructureStack", () => {
  let app: cdk.App;
  let stack: SalahSlotsInfrastructureStack;
  let template: Template;

  beforeEach(() => {
    app = new cdk.App();
    stack = new SalahSlotsInfrastructureStack(app, "TestStack");
    template = Template.fromStack(stack);
  });

  it("should create a Lambda function with the correct properties", () => {
    template.hasResourceProperties("AWS::Lambda::Function", {
      Runtime: "nodejs26.x",
      Handler: "SalahSlotsCalendar.handler",
      Timeout: 30,
    });
  });

  it("should create an IAM role with the correct managed policy", () => {
    template.hasResourceProperties("AWS::IAM::Role", {
      AssumeRolePolicyDocument: {
        Statement: [
          {
            Action: "sts:AssumeRole",
            Effect: "Allow",
            Principal: {
              Service: "lambda.amazonaws.com",
            },
          },
        ],
      },
      ManagedPolicyArns: [
        {
          "Fn::Join": [
            "",
            [
              "arn:",
              { Ref: "AWS::Partition" },
              ":iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
            ],
          ],
        },
      ],
    });
  });

  it("should create a custom cache policy with a one-hour TTL", () => {
    template.hasResourceProperties("AWS::CloudFront::CachePolicy", {
      CachePolicyConfig: {
        DefaultTTL: 3600,
        MaxTTL: 3600,
        MinTTL: 0,
        Name: "salah-slots-cache-policy",
      },
    });
  });

  it("should create a Lambda function URL with no authentication", () => {
    template.hasResourceProperties("AWS::Lambda::Url", {
      AuthType: "NONE",
    });
  });

  it("should use the Lambda function URL hostname as the CloudFront origin", () => {
    template.hasResourceProperties("AWS::CloudFront::Distribution", {
      DistributionConfig: {
        Origins: [
          Match.objectLike({
            DomainName: {
              "Fn::Select": [
                2,
                {
                  "Fn::Split": [
                    "/",
                    {
                      "Fn::GetAtt": [
                        Match.anyValue(),
                        "FunctionUrl",
                      ],
                    },
                  ],
                },
              ],
            },
          }),
        ],
      },
    });
  });

  it("should output the CloudFront distribution URL", () => {
    template.hasOutput("CloudFrontURL", {
      Description: "The CloudFront distribution URL",
    });
  });
});
