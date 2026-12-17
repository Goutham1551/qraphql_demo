import { ApolloClient,InMemoryCache,HttpLink } from "@apollo/client";

const httplink = new HttpLink({
    uri : "http://localhost:8080/graphql"
});

export const client = new ApolloClient({
    link : httplink,
    cache : new InMemoryCache(),
});

