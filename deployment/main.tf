terraform {
  required_providers {
    aws = {
      source = "hashicorp/aws"
    }
  }
}

# Connect to AWS
provider "aws" {
  region = var.aws_region
}

# Get the addresses AWS uses for its browser terminal
data "aws_ip_ranges" "ec2_instance_connect" {
  services = ["EC2_INSTANCE_CONNECT"]
  regions  = [var.aws_region]
}

# Get the latest Ubuntu image
data "aws_ssm_parameter" "ubuntu_ami" {
  name = "/aws/service/canonical/ubuntu/server/26.04/stable/current/amd64/hvm/ebs-gp3/ami-id"
}

# Create the firewall
resource "aws_security_group" "server_sg" {
  name        = "eventplanner-allow-http"
  description = "Allow inbound HTTP and SSH traffic"

  # Allow the web page
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Allow the API
  ingress {
    from_port   = var.app_port
    to_port     = var.app_port
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Allow the AWS browser terminal
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = data.aws_ip_ranges.ec2_instance_connect.cidr_blocks
  }

  # Let the server reach the internet
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Create the server
resource "aws_instance" "server" {
  ami                    = data.aws_ssm_parameter.ubuntu_ami.value
  instance_type          = var.instance_type
  vpc_security_group_ids = [aws_security_group.server_sg.id]

  # Run the startup script
  user_data = templatefile("user_data.tpl", {
    app_port = var.app_port
    app_repo = var.app_repo
  })

  # Make a new server if the startup script changes
  user_data_replace_on_change = true

  tags = {
    Name = var.instance_name
  }
}

# Show the web page address
output "frontend_url" {
  value = "http://${aws_instance.server.public_ip}"
}

# Show the API address
output "api_url" {
  value = "http://${aws_instance.server.public_ip}:${var.app_port}"
}