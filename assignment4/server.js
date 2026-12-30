const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString,
    GraphQLInt,
    GraphQLList,
    GraphQLNonNull,
    GraphQLEnumType,
    GraphQLInputObjectType,
    GraphQLError
} = require('graphql');

const app = express();
const PORT = 4000;

// -------------------------------
// 1. Sample Database
// -------------------------------

let trains = [
    {
        id: '1',
        trainNumber: '12001',
        name: 'Shatabdi Express',
        source: 'Delhi',
        destination: 'Agra',
        availableSeats: 5
    },
    {
        id: '2',
        trainNumber: '12951',
        name: 'Rajdhani Express',
        source: 'Delhi',
        destination: 'Mumbai',
        availableSeats: 3
    },
    {
        id: '3',
        trainNumber: '12301',
        name: 'Howrah Rajdhani',
        source: 'Delhi',
        destination: 'Kolkata',
        availableSeats: 0
    }
];

let passengers = [
    {
        id: '101',
        name: 'Rahul Sharma',
        age: 22
    },
    {
        id: '102',
        name: 'Priya Verma',
        age: 21
    }
];

let bookings = [];
let pnrCounter = 1001;

// -------------------------------
// 2. Seat Class Enum
// -------------------------------

const SeatClassEnum = new GraphQLEnumType({
    name: 'SeatClass',
    values: {
        SLEEPER: { value: 'SLEEPER' },
        AC_3: { value: 'AC_3' },
        AC_2: { value: 'AC_2' }
    }
});

// -------------------------------
// 3. Booking Input Type
// -------------------------------

const BookingInputType = new GraphQLInputObjectType({
    name: 'BookingInput',
    fields: {
        trainId: { type: new GraphQLNonNull(GraphQLString) },
        passengerId: { type: new GraphQLNonNull(GraphQLString) },
        seatClass: { type: new GraphQLNonNull(SeatClassEnum) }
    }
});

// -------------------------------
// 4. Train Type
// -------------------------------

const TrainType = new GraphQLObjectType({
    name: 'Train',
    fields: {
        id: { type: GraphQLString },
        trainNumber: { type: GraphQLString },
        name: { type: GraphQLString },
        source: { type: GraphQLString },
        destination: { type: GraphQLString },
        availableSeats: { type: GraphQLInt }
    }
});

// -------------------------------
// 5. Passenger Type
// -------------------------------

const PassengerType = new GraphQLObjectType({
    name: 'Passenger',
    fields: () => ({
        id: { type: GraphQLString },
        name: { type: GraphQLString },
        age: { type: GraphQLInt },

        bookings: {
            type: new GraphQLList(BookingType),
            resolve: (passenger) => {
                return bookings.filter(
                    b => b.passengerId === passenger.id
                );
            }
        }
    })
});
// -------------------------------
// 6. Booking Type
// -------------------------------

// Defined after the other types using lazy fields


const BookingType = new GraphQLObjectType({
    name: 'Booking',
    fields: () => ({
        pnr: { type: GraphQLString },

        train: {
            type: TrainType,
            resolve: (booking) => {
                return trains.find(t => t.id === booking.trainId);
            }
        },

        passenger: {
            type: PassengerType,
            resolve: (booking) => {
                return passengers.find(
                    p => p.id === booking.passengerId
                );
            }
        },

        seatClass: { type: SeatClassEnum },
        status: { type: GraphQLString }
    })
});

// -------------------------------
// 7. GraphQL Queries
// -------------------------------

const RootQuery = new GraphQLObjectType({
    name: 'Query',

    fields: {

        // Search trains by source and destination
        searchTrains: {
            type: new GraphQLList(TrainType),

            args: {
                source: { type: new GraphQLNonNull(GraphQLString) },
                destination: { type: new GraphQLNonNull(GraphQLString) }
            },

            resolve: (_, args) => {
                return trains.filter(
                    train =>
                        train.source.toLowerCase() === args.source.toLowerCase() &&
                        train.destination.toLowerCase() === args.destination.toLowerCase()
                );
            }
        },

        // Search booking using PNR
        bookingByPNR: {
            type: BookingType,

            args: {
                pnr: { type: new GraphQLNonNull(GraphQLString) }
            },

            resolve: (_, args) => {
                const booking = bookings.find(
                    b => b.pnr === args.pnr
                );

                if (!booking) {
                    throw new GraphQLError('Booking not found for this PNR');
                }

                return booking;
            }
        }
    }
});

// -------------------------------
// 8. GraphQL Mutations
// -------------------------------

const RootMutation = new GraphQLObjectType({
    name: 'Mutation',

    fields: {

        // Book Railway Ticket
        bookTicket: {
            type: BookingType,

            args: {
                input: {
                    type: new GraphQLNonNull(BookingInputType)
                }
            },

            resolve: (_, args) => {

                const { trainId, passengerId, seatClass } = args.input;

                const train = trains.find(
                    t => t.id === trainId
                );

                const passenger = passengers.find(
                    p => p.id === passengerId
                );

                if (!train) {
                    throw new GraphQLError('Train not found');
                }

                if (!passenger) {
                    throw new GraphQLError('Passenger not found');
                }

                // Check seat availability
                if (train.availableSeats <= 0) {
                    throw new GraphQLError(
                        'Booking failed: No seats available'
                    );
                }

                // Decrease available seats
                train.availableSeats--;

                // Generate PNR
                const booking = {
                    pnr: 'PNR' + pnrCounter++,
                    trainId: trainId,
                    passengerId: passengerId,
                    seatClass: seatClass,
                    status: 'CONFIRMED'
                };

                bookings.push(booking);

                return booking;
            }
        },

        // Cancel Railway Ticket
        cancelTicket: {
            type: BookingType,

            args: {
                pnr: {
                    type: new GraphQLNonNull(GraphQLString)
                }
            },

            resolve: (_, args) => {

                const booking = bookings.find(
                    b => b.pnr === args.pnr
                );

                if (!booking) {
                    throw new GraphQLError('Invalid PNR number');
                }

                if (booking.status === 'CANCELLED') {
                    throw new GraphQLError(
                        'Ticket is already cancelled'
                    );
                }

                // Restore available seats
                const train = trains.find(
                    t => t.id === booking.trainId
                );

                train.availableSeats++;

                // Update booking status
                booking.status = 'CANCELLED';

                return booking;
            }
        }
    }
});

// -------------------------------
// 9. Create GraphQL Schema
// -------------------------------

const schema = new GraphQLSchema({
    query: RootQuery,
    mutation: RootMutation
});

// -------------------------------
// 10. GraphQL Server
// -------------------------------

app.use('/graphql', graphqlHTTP({
    schema: schema,
    graphiql: true
}));

// -------------------------------
// 11. Start Server
// -------------------------------

app.listen(PORT, () => {
    console.log('================================');
    console.log('Railway Ticket Booking API Started');
    console.log('Server URL: http://localhost:' + PORT + '/graphql');
    console.log('Port Number: ' + PORT);
    console.log('================================');
});