#!/bin/bash
# AWS Deployment Preparation Script
# This script prepares the application for deployment to AWS Elastic Beanstalk
# or AWS ECS (Elastic Container Service) for Enterprise-grade scaling.

echo "Preparing JobTracker Pro for AWS Deployment..."

# 1. Zip the necessary files for Elastic Beanstalk
echo "Zipping Docker configuration..."
zip -r aws-deployment.zip docker-compose.yml server/ client/ .ebextensions/

echo "Deployment package aws-deployment.zip created successfully."
echo "You can now upload this via the AWS Management Console to Elastic Beanstalk."
echo "Alternatively, the CI/CD pipeline (.github/workflows/main.yml) will handle this automatically on push to 'main'."
