FROM ubuntu:focal

RUN apt-get update && apt-get install -y \
    curl
RUN curl -sL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get update -y && \    
    apt-get install -y nodejs
RUN apt-get install git -y


WORKDIR /home/app

COPY main.sh main.sh



ENTRYPOINT ["/home/app/main.sh"]