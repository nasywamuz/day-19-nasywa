export default function createUserRepository({ prisma }) {
    return {
        async findAll() {
            return await prisma.user.findMany();
        },

        async findUserByEmail(email) {
            return await prisma.user.findUnique({
                where: { email: email },
            });
        },

        async findUserById(id) {
            return await prisma.user.findUnique({
                where: { id: Number(id) },
            });
        },

        async create(user) {
            return await prisma.user.create({
                data: {
                    email: user.email,
                    password: user.password,
                    username: user.username,
                    role: user.role
                },
            });
        },

        async update(id, data) {
            try {
                return await prisma.user.update({
                    where: { id: Number(id) },
                    data: data,
                });
            } catch (error) {
                if (error.code === 'P2002') throw new Error("Email already taken");
                throw error;
            }
        },

        async remove(id) {
            return await prisma.user.delete({
                where: { id: Number(id) }
            });
        },
    };
}