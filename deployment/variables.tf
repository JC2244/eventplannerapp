# Set the AWS region
variable "aws_region" {
  type    = string
  default = "us-east-1"
}

# Name the server
variable "instance_name" {
  type    = string
  default = "eventplanner"
}

# Choose the server size
variable "instance_type" {
  type    = string
  default = "t3.small"
}

# Set the port the API runs on
variable "app_port" {
  type    = number
  default = 8000
}

# Set where the server downloads the code from
variable "app_repo" {
  type    = string
  default = "https://github.com/JC2244/eventplannerapp.git"
}
