from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Event

SAMPLE_EVENTS = [
    {
        "slug": "founder-friday-mixer",
        "title": "Founder Friday Mixer",
        "date": "August 14, 2026",
        "time": "6:00 PM - 8:30 PM",
        "venue": "Truve Sol Hub",
        "address": "500 Terry Francois Blvd, San Francisco, CA",
        "type": "Networking",
        "description": "An easygoing evening for founders to meet, swap notes, and find their next collaborator.",
        "long_description": (
            "Kick off your weekend with fellow founders over drinks and light bites. "
            "Whether you're pre-seed or scaling, come meet people building in the same "
            "trenches, trade lessons learned, and maybe find your next co-founder, "
            "advisor, or hire."
        ),
        "agenda": [
            {"time": "6:00 PM", "item": "Doors open, drinks & networking"},
            {"time": "6:45 PM", "item": "Lightning intros (60 seconds each)"},
            {"time": "7:30 PM", "item": "Open networking"},
            {"time": "8:15 PM", "item": "Closing remarks"},
        ],
        "speakers": [
            {"name": "Priya Nair", "role": "Founder, Loopward"},
            {"name": "Marcus Chen", "role": "Founder, Fieldnote"},
        ],
        "spots": 42,
        "capacity": 60,
        "price": "Free",
        "featured": True,
    },
    {
        "slug": "pitch-night-vol-3",
        "title": "Pitch Night: Vol. 3",
        "date": "August 28, 2026",
        "time": "6:30 PM - 9:00 PM",
        "venue": "The Yard Coworking",
        "address": "222 Second St, San Francisco, CA",
        "type": "Pitch Event",
        "description": "Five early-stage founders pitch to a room of investors and peers, live feedback included.",
        "long_description": (
            "Watch five early-stage startups pitch live, get real-time feedback from a "
            "panel of investors, and stick around for Q&A and networking afterward. "
            "Open to founders, investors, and anyone curious about what's being built "
            "in the community right now."
        ),
        "agenda": [
            {"time": "6:30 PM", "item": "Check-in & networking"},
            {"time": "7:00 PM", "item": "Pitches (5 founders x 8 minutes)"},
            {"time": "8:15 PM", "item": "Investor panel feedback"},
            {"time": "8:45 PM", "item": "Open networking"},
        ],
        "speakers": [
            {"name": "Dana Whitfield", "role": "Partner, Bay Arc Ventures"},
            {"name": "Sam Okafor", "role": "Angel Investor"},
        ],
        "spots": 0,
        "capacity": 80,
        "price": "Free",
        "featured": False,
    },
    {
        "slug": "founders-coffee-chat",
        "title": "Founders Coffee Chat",
        "date": "September 5, 2026",
        "time": "9:00 AM - 10:30 AM",
        "venue": "Ritual Coffee Roasters",
        "address": "1300 Valencia St, San Francisco, CA",
        "type": "Meetup",
        "description": "A small, informal coffee meetup for founders to compare notes before the week gets going.",
        "long_description": (
            "No agenda, no pitches — just coffee and honest conversation with other "
            "founders. A good spot to vent, get advice, or just remember you're not "
            "building alone."
        ),
        "agenda": [
            {"time": "9:00 AM", "item": "Arrive & grab coffee"},
            {"time": "9:15 AM", "item": "Open roundtable discussion"},
            {"time": "10:15 AM", "item": "Wrap up"},
        ],
        "speakers": [],
        "spots": 15,
        "capacity": 20,
        "price": "Free",
        "featured": False,
    },
    {
        "slug": "truve-sol-demo-day",
        "title": "Truve Sol Demo Day",
        "date": "September 19, 2026",
        "time": "5:00 PM - 9:00 PM",
        "venue": "Fort Mason Center",
        "address": "2 Marina Blvd, San Francisco, CA",
        "type": "Conference",
        "description": "Our quarterly showcase — a full evening of demos, networking, and community celebration.",
        "long_description": (
            "Our biggest event of the quarter. Ten startups from the community demo "
            "what they've shipped, followed by open networking with founders, "
            "investors, and operators from across the Bay Area ecosystem."
        ),
        "agenda": [
            {"time": "5:00 PM", "item": "Doors open"},
            {"time": "5:30 PM", "item": "Welcome & opening remarks"},
            {"time": "6:00 PM", "item": "Startup demos"},
            {"time": "7:30 PM", "item": "Networking reception"},
        ],
        "speakers": [
            {"name": "Elena Vasquez", "role": "Community Lead, Truve Sol"},
            {"name": "James Park", "role": "Founder, Northlight AI"},
            {"name": "Riya Kapoor", "role": "Founder, Groveline"},
        ],
        "spots": 120,
        "capacity": 150,
        "price": "Free",
        "featured": False,
    },
]


async def seed_events(db: AsyncSession) -> None:
    count = await db.scalar(select(func.count()).select_from(Event))
    if count and count > 0:
        return
    db.add_all([Event(**data) for data in SAMPLE_EVENTS])
    await db.commit()
    print(f"Seeded {len(SAMPLE_EVENTS)} events")
