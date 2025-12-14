# Family VPN Interface

Telegram bot for managing WireGuard VPN peers on personal VDS.

## Features

- ✅ User management (ROOT access)
- ✅ Peer (WireGuard config) management
- ✅ QR code generation for quick connection
- ✅ Config file download
- ✅ Inline keyboard navigation
- ✅ Pagination for user lists
- ✅ Error handling and validation

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

3. Build the project:
```bash
npm run build
```

4. Run the bot:
```bash
npm start
```

For development:
```bash
npm run dev
```

## Environment Variables

- `BOT_TOKEN` - Telegram bot token from @BotFather
- `ROOT_USER_TG_ID` - Telegram ID of root user(s), comma-separated (e.g., `123456789` or `123456789,987654321`)

## Architecture

### Project Structure

```
src/
├── index.ts              # Bot initialization and entry point
├── handlers/             # Command and callback handlers
│   ├── mainHandler.ts    # Main screen handler
│   ├── peersHandler.ts   # Peer management handlers
│   └── usersHandler.ts   # User management handlers (ROOT)
├── ui/                   # Keyboard builders
│   └── keyboards.ts      # All inline keyboard generation
├── services/             # Business logic
│   ├── usersService.ts   # User management (in-memory)
│   └── peersService.ts   # Peer management (in-memory)
├── types/                # TypeScript interfaces
│   └── index.ts          # Type definitions
└── utils/                # Utility functions
    ├── auth.ts           # ROOT user checks
    └── callback.ts       # Callback data parsing/validation
```

### Key Design Decisions

1. **State Machine Navigation**: Uses `callback_data` as state machine for navigation between screens
2. **Separation of Concerns**: Clear separation between handlers, services, and UI
3. **In-Memory Storage**: Currently uses Map/Array for storage, ready for database migration
4. **Stub Implementation**: WireGuard operations are stubbed with TODO comments for future SSH integration
5. **Error Handling**: All handlers wrapped in try-catch to prevent bot crashes

## Screens

1. **Main Screen** - List of user's peers, navigation buttons
2. **Peers List** - List of all user's peers
3. **Peer Detail** - QR code, download, delete options
4. **Users Management** (ROOT) - Add user, list users
5. **Users List** - Paginated list of users (10 per page)
6. **User Detail** - User info, delete option

## Future Enhancements

- [ ] Real WireGuard integration via SSH
- [ ] Database migration (PostgreSQL/MySQL)
- [ ] Docker deployment configuration
- [ ] Peer naming customization
- [ ] Statistics and monitoring
- [ ] Backup/restore functionality

## Development Notes

- All WireGuard operations are currently stubbed
- SSH integration points are marked with `TODO` comments
- Database migration points are marked in service files
- Callback data format: `action:peerId:userId:page`

