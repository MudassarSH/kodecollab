FROM ubuntu:22.04

RUN echo "Setting up C development environment"
# Create the non-root user
RUN useradd -m sandboxuser

# Install the bash and gcc
RUN apt-get update && apt-get install -y \ 
    curl \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# check the version
RUN gcc --version

USER sandboxuser:13216651:43216651
WORKDIR /home/sandboxuser


CMD ["bash"]