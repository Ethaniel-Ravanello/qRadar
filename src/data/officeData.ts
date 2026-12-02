import type { Squad, Playbook } from '../types';
import { buildRealSquads } from './realSquads';

// Mock squads: floor layout templates (zones, desk positions) and the fallback
// data when scripts/atlassian/squads.json is absent. See realSquads.ts.
const TEMPLATE_SQUADS: Squad[] = [
  {
    "id": "squad-hermes",
    "name": "Row 1: Squad Red (Developer)",
    "alias": "Red",
    "leadPN": "PN 901010 (Reza Pratama)",
    "sprint": "Sprint 28 (Day 7/10)",
    "sprintGoal": "Fast Checkout QRIS Cross-Border & Settlement Latency <80ms",
    "zoneCenter": [
      11.5,
      0,
      18.9
    ],
    "zoneColor": "#ef4444",
    "metrics": {
      "totalStoryPoints": 72,
      "completedStoryPoints": 56,
      "defects": {
        "p1": 1,
        "p2": 2,
        "p3": 3
      },
      "approvals": {
        "brd": true,
        "sitSignOff": true,
        "uatSignOff": true,
        "secmanSignOff": false,
        "rfcDeployment": false
      },
      "pipeline": {
        "stage": "SECMAN",
        "health": "yellow",
        "sonarCoverage": 92.4
      }
    },
    "members": [
      {
        "id": "squad-hermes-in-1",
        "pn": "901010",
        "name": "Reza Pratama",
        "shortName": "Reza",
        "isStanding": false,
        "role": "SL",
        "avatarColor": "#f59e0b",
        "deskPosition": [
          6,
          0,
          18.49
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Sprint 28 on-track! Target RFC deployment weekend ini siap.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-101",
            "title": "Task: Sprint 28 on-track! Target RFC deployment wee",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-hermes-in-2",
        "pn": "901011",
        "name": "Andi Wijaya",
        "shortName": "Andi",
        "isStanding": false,
        "role": "SM",
        "avatarColor": "#8b5cf6",
        "deskPosition": [
          7.6,
          0,
          18.49
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "User story sprint 29 backlog grooming sudah siap di Jira.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-102",
            "title": "Task: User story sprint 29 backlog grooming sudah s",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-hermes-in-3",
        "pn": "901012",
        "name": "Dewi Anggraini",
        "shortName": "Dewi",
        "isStanding": false,
        "role": "SM",
        "avatarColor": "#10b981",
        "deskPosition": [
          6,
          0,
          19.31
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "📋 RFC CAB release governance checklist & deployment plan ready.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-103",
            "title": "Task: 📋 RFC CAB release governance checklist & dep",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-hermes-in-4",
        "pn": "901013",
        "name": "Alisha Zahra",
        "shortName": "Alisha",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#a855f7",
        "deskPosition": [
          7.6,
          0,
          19.31
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "🎨 Design token system & merchant dynamic keypad UI v2.8 ready.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-104",
            "title": "Task: 🎨 Design token system & merchant dynamic key",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-hermes-out-1",
        "pn": "901020",
        "name": "Dimas Ardiansyah",
        "shortName": "Dimas",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#3b82f6",
        "deskPosition": [
          10.6,
          0,
          18.49
        ],
        "rotationY": 3.141592653589793,
        "status": "blocked",
        "speechBubble": "⚠️ Blocker: Menunggu response API Switcher Mock Sandbox dari Partner.",
        "isBlocker": true,
        "jiraTickets": [
          {
            "key": "HER-201",
            "title": "Task: ⚠️ Blocker: Menunggu response API Switcher Mo",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "Highest"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-2",
        "pn": "901021",
        "name": "Rian Hidayat",
        "shortName": "Rian",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#2563eb",
        "deskPosition": [
          12.2,
          0,
          18.49
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "🚀 Webhook callback retry latency tembus 45ms (target <80ms).",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-202",
            "title": "Task: 🚀 Webhook callback retry latency tembus 45ms",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-3",
        "pn": "901022",
        "name": "Bayu Samudra",
        "shortName": "Bayu",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0284c7",
        "deskPosition": [
          13.8,
          0,
          18.49
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "⚡ Redis cluster replica sync latency normal <15ms.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-203",
            "title": "Task: ⚡ Redis cluster replica sync latency normal <",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-4",
        "pn": "901023",
        "name": "Fahmi Nugraha",
        "shortName": "Fahmi",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0369a1",
        "deskPosition": [
          15.4,
          0,
          18.49
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "☸️ K8s pod autoscaler qcash-api scaled to 12 replicas ready for peak.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-204",
            "title": "Task: ☸️ K8s pod autoscaler qcash-api scaled to 12 ",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-5",
        "pn": "901024",
        "name": "Nadia Salsabila",
        "shortName": "Nadia",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#ec4899",
        "deskPosition": [
          10.6,
          0,
          19.31
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "🎨 Merchant Soundbox Audio Notification integration ready.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-205",
            "title": "Task: 🎨 Merchant Soundbox Audio Notification integ",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-6",
        "pn": "901025",
        "name": "Kevin Sanjaya",
        "shortName": "Kevin",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#06b6d4",
        "deskPosition": [
          12.2,
          0,
          19.31
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "✨ QRIS Scanner Camera auto-focus & dark mode UI tested.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-206",
            "title": "Task: ✨ QRIS Scanner Camera auto-focus & dark mode ",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-7",
        "pn": "90185980",
        "name": "Ethaniel Ravanello",
        "shortName": "Ethaniel",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#10b981",
        "deskPosition": [
          13.8,
          0,
          19.31
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "🧪 Running automated regression 120 test cases on Payment API.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "HER-207",
            "title": "Task: 🧪 Running automated regression 120 test case",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-hermes-out-8",
        "pn": "901027",
        "name": "Siti Rahma",
        "shortName": "Siti",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#059669",
        "deskPosition": [
          15.4,
          0,
          19.31
        ],
        "rotationY": 0,
        "status": "blocked",
        "speechBubble": "⚠️ Defect P1: Callback timeout saat transaksi di atas Rp 5.000.000.",
        "isBlocker": true,
        "jiraTickets": [
          {
            "key": "HER-208",
            "title": "Task: ⚠️ Defect P1: Callback timeout saat transaksi",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "Highest"
          }
        ],
        "bitbucket": {
          "repo": "squad-hermes-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      }
    ]
  },
  {
    "id": "squad-slytherin",
    "name": "Row 2: Squad Red (QA)",
    "alias": "Red",
    "leadPN": "PN 90164890 (Citra Dewi)",
    "sprint": "Sprint 19 (Day 5/10)",
    "sprintGoal": "Multi-Currency High-Yield Ledger & Vault HSM Key Rotation Compliance",
    "zoneCenter": [
      11.5,
      0,
      14.7
    ],
    "zoneColor": "#ef4444",
    "metrics": {
      "totalStoryPoints": 80,
      "completedStoryPoints": 62,
      "defects": {
        "p1": 0,
        "p2": 2,
        "p3": 1
      },
      "approvals": {
        "brd": true,
        "sitSignOff": true,
        "uatSignOff": false,
        "secmanSignOff": false,
        "rfcDeployment": false
      },
      "pipeline": {
        "stage": "SIT",
        "health": "green",
        "sonarCoverage": 94.1
      }
    },
    "members": [
      {
        "id": "squad-slytherin-in-1",
        "pn": "901110",
        "name": "Citra Dewi",
        "shortName": "Citra",
        "isStanding": false,
        "role": "SL",
        "avatarColor": "#f59e0b",
        "deskPosition": [
          6,
          0,
          14.29
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Audit arsitektur Multi-Currency Ledger bersama BI berjalan lancar.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-101",
            "title": "Task: Audit arsitektur Multi-Currency Ledger bersam",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-slytherin-in-2",
        "pn": "901111",
        "name": "Bagus Setiawan",
        "shortName": "Bagus",
        "isStanding": false,
        "role": "SM",
        "avatarColor": "#8b5cf6",
        "deskPosition": [
          7.6,
          0,
          14.29
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Backlog grooming compliance HSM rotation sprint 20 selesai.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-102",
            "title": "Task: Backlog grooming compliance HSM rotation spri",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-slytherin-in-3",
        "pn": "901112",
        "name": "Taufik Hidayat",
        "shortName": "Taufik",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0284c7",
        "deskPosition": [
          6,
          0,
          15.11
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "PCI-DSS Level 1 compliance audit trail logging configured.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-103",
            "title": "Task: PCI-DSS Level 1 compliance audit trail loggin",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-slytherin-in-4",
        "pn": "901113",
        "name": "Dedy Mizwar",
        "shortName": "Dedy",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#1d4ed8",
        "deskPosition": [
          7.6,
          0,
          15.11
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Standby sync ledger batch end-of-day.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-104",
            "title": "Task: Standby sync ledger batch end-of-day.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-slytherin-out-1",
        "pn": "901120",
        "name": "Satria Wicaksono",
        "shortName": "Satria",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#3b82f6",
        "deskPosition": [
          10.6,
          0,
          14.29
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Vault transit key encryption decryption latency <20ms.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-201",
            "title": "Task: Vault transit key encryption decryption laten",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-2",
        "pn": "901121",
        "name": "Arif Budiman",
        "shortName": "Arif",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#2563eb",
        "deskPosition": [
          12.2,
          0,
          14.29
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Database sharding ledger partition table siap.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-202",
            "title": "Task: Database sharding ledger partition table siap",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-3",
        "pn": "901122",
        "name": "Ilham Saputra",
        "shortName": "Ilham",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0369a1",
        "deskPosition": [
          13.8,
          0,
          14.29
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "HSM Thales PayShield key rotation automated cron script running.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-203",
            "title": "Task: HSM Thales PayShield key rotation automated c",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-4",
        "pn": "901123",
        "name": "Hendra Gunawan",
        "shortName": "Hendra",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#1e40af",
        "deskPosition": [
          15.4,
          0,
          14.29
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Multi-region replica failover test passed.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-204",
            "title": "Task: Multi-region replica failover test passed.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-5",
        "pn": "901124",
        "name": "Maya Anggraini",
        "shortName": "Maya",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#ec4899",
        "deskPosition": [
          10.6,
          0,
          15.11
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Multi-currency balance card UI render normal.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-205",
            "title": "Task: Multi-currency balance card UI render normal.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-6",
        "pn": "901125",
        "name": "Alif Pratama",
        "shortName": "Alif",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#06b6d4",
        "deskPosition": [
          12.2,
          0,
          15.11
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Currency exchange calculator keypad fix.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-206",
            "title": "Task: Currency exchange calculator keypad fix.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-7",
        "pn": "901126",
        "name": "Putri Amelia",
        "shortName": "Putri",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#10b981",
        "deskPosition": [
          13.8,
          0,
          15.11
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Test suite 100,000 cases currency conversion passed.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "SLY-207",
            "title": "Task: Test suite 100,000 cases currency conversion ",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-slytherin-out-8",
        "pn": "901127",
        "name": "Danang Saputra",
        "shortName": "Danang",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#059669",
        "deskPosition": [
          15.4,
          0,
          15.11
        ],
        "rotationY": 0,
        "status": "blocked",
        "speechBubble": "⚠️ Defect P2: Multi-currency rounding precision mismatch on EUR/IDR.",
        "isBlocker": true,
        "jiraTickets": [
          {
            "key": "SLY-208",
            "title": "Task: ⚠️ Defect P2: Multi-currency rounding precisi",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "Highest"
          }
        ],
        "bitbucket": {
          "repo": "squad-slytherin-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      }
    ]
  },
  {
    "id": "squad-red",
    "name": "Row 3: Squad Leaf",
    "alias": "Leaf",
    "leadPN": "PN 90112344 (Bambang Soediro)",
    "sprint": "Sprint 14 (Day 3/10)",
    "sprintGoal": "Real-Time Fraud Detection Engine & Suspicious Pattern Blocking",
    "zoneCenter": [
      11.5,
      0,
      10.5
    ],
    "zoneColor": "#22c55e",
    "metrics": {
      "totalStoryPoints": 65,
      "completedStoryPoints": 30,
      "defects": {
        "p1": 1,
        "p2": 1,
        "p3": 2
      },
      "approvals": {
        "brd": true,
        "sitSignOff": true,
        "uatSignOff": false,
        "secmanSignOff": false,
        "rfcDeployment": false
      },
      "pipeline": {
        "stage": "DEV",
        "health": "yellow",
        "sonarCoverage": 91.2
      }
    },
    "members": [
      {
        "id": "squad-red-in-1",
        "pn": "901210",
        "name": "Bambang Soediro",
        "shortName": "Bambang",
        "isStanding": false,
        "role": "SL",
        "avatarColor": "#f59e0b",
        "deskPosition": [
          6,
          0,
          10.09
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Risk model scoring tuning for QRIS suspicious velocity.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-101",
            "title": "Task: Risk model scoring tuning for QRIS suspicious",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-red-in-2",
        "pn": "901211",
        "name": "Indah Kusuma",
        "shortName": "Indah",
        "isStanding": false,
        "role": "SM",
        "avatarColor": "#8b5cf6",
        "deskPosition": [
          7.6,
          0,
          10.09
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Sprint review with Risk Governance team scheduled.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-102",
            "title": "Task: Sprint review with Risk Governance team sched",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-red-in-3",
        "pn": "901212",
        "name": "Riko Pratama",
        "shortName": "Riko",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#b91c1c",
        "deskPosition": [
          6,
          0,
          10.91
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "ML feature store integration for fraud classification.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-103",
            "title": "Task: ML feature store integration for fraud classi",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-red-in-4",
        "pn": "901213",
        "name": "Sari Melati",
        "shortName": "Sari",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#f43f5e",
        "deskPosition": [
          7.6,
          0,
          10.91
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Real-time blacklist management UI component.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-104",
            "title": "Task: Real-time blacklist management UI component.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-red-out-1",
        "pn": "901220",
        "name": "Agus Prasetyo",
        "shortName": "Agus",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#3b82f6",
        "deskPosition": [
          10.6,
          0,
          10.09
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Rule engine Drools migration to Go microservice.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-201",
            "title": "Task: Rule engine Drools migration to Go microservi",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-2",
        "pn": "901221",
        "name": "Gilang Ramadhan",
        "shortName": "Gilang",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#2563eb",
        "deskPosition": [
          12.2,
          0,
          10.09
        ],
        "rotationY": 3.141592653589793,
        "status": "blocked",
        "speechBubble": "⚠️ Blocker: Connection pool timeout to Fraud DB.",
        "isBlocker": true,
        "jiraTickets": [
          {
            "key": "RED-202",
            "title": "Task: ⚠️ Blocker: Connection pool timeout to Fraud ",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "Highest"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-3",
        "pn": "901222",
        "name": "Erik Sandi",
        "shortName": "Erik",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0284c7",
        "deskPosition": [
          13.8,
          0,
          10.09
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Kafka partition consumer for high-velocity payment.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-203",
            "title": "Task: Kafka partition consumer for high-velocity pa",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-4",
        "pn": "901223",
        "name": "Wawan Setiawan",
        "shortName": "Wawan",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0369a1",
        "deskPosition": [
          15.4,
          0,
          10.09
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Zero-trust IAM token verification middleware.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-204",
            "title": "Task: Zero-trust IAM token verification middleware.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-5",
        "pn": "901224",
        "name": "Dewi Lestari",
        "shortName": "Dewi",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#ec4899",
        "deskPosition": [
          10.6,
          0,
          10.91
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Fraud alerts dashboard realtime WebSocket integration.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-205",
            "title": "Task: Fraud alerts dashboard realtime WebSocket int",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-6",
        "pn": "901225",
        "name": "Fandi Ahmad",
        "shortName": "Fandi",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#06b6d4",
        "deskPosition": [
          12.2,
          0,
          10.91
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Transaction replay timeline UI component ready.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-206",
            "title": "Task: Transaction replay timeline UI component read",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-7",
        "pn": "901226",
        "name": "Lestari Handayani",
        "shortName": "Lestari",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#10b981",
        "deskPosition": [
          13.8,
          0,
          10.91
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Load testing fraud rule engine with 15k TPS.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-207",
            "title": "Task: Load testing fraud rule engine with 15k TPS.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-red-out-8",
        "pn": "901227",
        "name": "Rudi Hermawan",
        "shortName": "Rudi",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#059669",
        "deskPosition": [
          15.4,
          0,
          10.91
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Defect verification on duplicate card check.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "RED-208",
            "title": "Task: Defect verification on duplicate card check.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-red-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      }
    ]
  },
  {
    "id": "squad-pegasus",
    "name": "Row 4: Technical Writer",
    "alias": "Technical Writer",
    "leadPN": "PN 90145678 (Hendro Nugroho)",
    "sprint": "Sprint 22 (Day 8/10)",
    "sprintGoal": "Merchant QRIS Soundbox & POS Terminal IoT Bluetooth Sync",
    "zoneCenter": [
      11.5,
      0,
      6.3
    ],
    "zoneColor": "#8b5cf6",
    "metrics": {
      "totalStoryPoints": 70,
      "completedStoryPoints": 58,
      "defects": {
        "p1": 0,
        "p2": 1,
        "p3": 1
      },
      "approvals": {
        "brd": true,
        "sitSignOff": true,
        "uatSignOff": true,
        "secmanSignOff": false,
        "rfcDeployment": false
      },
      "pipeline": {
        "stage": "UAT",
        "health": "green",
        "sonarCoverage": 93.8
      }
    },
    "members": [
      {
        "id": "squad-pegasus-in-1",
        "pn": "901310",
        "name": "Hendro Nugroho",
        "shortName": "Hendro",
        "isStanding": false,
        "role": "SL",
        "avatarColor": "#f59e0b",
        "deskPosition": [
          6,
          0,
          5.89
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Pilot rollout 500 soundbox unit di merchant DKI.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-101",
            "title": "Task: Pilot rollout 500 soundbox unit di merchant D",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-pegasus-in-2",
        "pn": "901311",
        "name": "Ratna Juwita",
        "shortName": "Ratna",
        "isStanding": false,
        "role": "SM",
        "avatarColor": "#8b5cf6",
        "deskPosition": [
          7.6,
          0,
          5.89
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "UAT sign-off document from Retail Banking received.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-102",
            "title": "Task: UAT sign-off document from Retail Banking rec",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-pegasus-in-3",
        "pn": "901312",
        "name": "Adit Nugroho",
        "shortName": "Adit",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#7c3aed",
        "deskPosition": [
          6,
          0,
          6.71
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Soundbox audio synthesis cache layer ready.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-103",
            "title": "Task: Soundbox audio synthesis cache layer ready.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-pegasus-in-4",
        "pn": "901313",
        "name": "Mega Bintang",
        "shortName": "Mega",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#c084fc",
        "deskPosition": [
          7.6,
          0,
          6.71
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Device firmware management dashboard.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-104",
            "title": "Task: Device firmware management dashboard.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-service",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "1 hour ago",
          "sonarScore": 94
        }
      },
      {
        "id": "squad-pegasus-out-1",
        "pn": "901320",
        "name": "Iqbal Maulana",
        "shortName": "Iqbal",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#3b82f6",
        "deskPosition": [
          10.6,
          0,
          5.89
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "MQTT broker clustering for 1M IoT devices ready.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-201",
            "title": "Task: MQTT broker clustering for 1M IoT devices rea",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-2",
        "pn": "901321",
        "name": "Gita Savitri",
        "shortName": "Gita",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#2563eb",
        "deskPosition": [
          12.2,
          0,
          5.89
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Firmware OTA update encryption verification.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-202",
            "title": "Task: Firmware OTA update encryption verification.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-3",
        "pn": "901322",
        "name": "Arya Putra",
        "shortName": "Arya",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0284c7",
        "deskPosition": [
          13.8,
          0,
          5.89
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "POS hardware serial driver integration.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-203",
            "title": "Task: POS hardware serial driver integration.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-4",
        "pn": "901323",
        "name": "Dodi Hidayat",
        "shortName": "Dodi",
        "isStanding": false,
        "role": "BE",
        "avatarColor": "#0369a1",
        "deskPosition": [
          15.4,
          0,
          5.89
        ],
        "rotationY": 3.141592653589793,
        "status": "active",
        "speechBubble": "Telemetry streaming buffer tuning.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-204",
            "title": "Task: Telemetry streaming buffer tuning.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-5",
        "pn": "901324",
        "name": "Bayu Wibowo",
        "shortName": "Bayu",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#ec4899",
        "deskPosition": [
          10.6,
          0,
          6.71
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Merchant terminal status live telemetry widget.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-205",
            "title": "Task: Merchant terminal status live telemetry widge",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-6",
        "pn": "901325",
        "name": "Tari Permata",
        "shortName": "Tari",
        "isStanding": false,
        "role": "FE",
        "avatarColor": "#06b6d4",
        "deskPosition": [
          12.2,
          0,
          6.71
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Soundbox voice prompt audio selector UI.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-206",
            "title": "Task: Soundbox voice prompt audio selector UI.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-7",
        "pn": "901326",
        "name": "Wahyu Hidayat",
        "shortName": "Wahyu",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#10b981",
        "deskPosition": [
          13.8,
          0,
          6.71
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Automated battery consumption stress test running.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-207",
            "title": "Task: Automated battery consumption stress test run",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      },
      {
        "id": "squad-pegasus-out-8",
        "pn": "901327",
        "name": "Dian Pratiwi",
        "shortName": "Dian",
        "isStanding": false,
        "role": "QA",
        "avatarColor": "#059669",
        "deskPosition": [
          15.4,
          0,
          6.71
        ],
        "rotationY": 0,
        "status": "active",
        "speechBubble": "Bluetooth LE reconnect automated test passed.",
        "isBlocker": false,
        "jiraTickets": [
          {
            "key": "PEG-208",
            "title": "Task: Bluetooth LE reconnect automated test passed.",
            "status": "In Progress",
            "storyPoints": 5,
            "priority": "High"
          }
        ],
        "bitbucket": {
          "repo": "squad-pegasus-core",
          "branch": "main",
          "activePR": null,
          "prStatus": null,
          "lastCommit": "30 mins ago",
          "sonarScore": 92
        }
      }
    ]
  }
];

/** Real QLA squads (testers only) when configured, otherwise the mock squads. */
export const INITIAL_SQUADS: Squad[] = buildRealSquads(TEMPLATE_SQUADS) ?? TEMPLATE_SQUADS;

export const PLAYBOOK_TEMPLATES: Playbook[] = [
  {
    "id": "daily-briefing",
    "title": "DAILY MORNING BRIEFING",
    "schedule": "Every day at 9am",
    "description": "Summarize sprint priorities, active blockers, and what changed overnight.",
    "status": "ready",
    "tag": "AGILE"
  },
  {
    "id": "nightly-code-review",
    "title": "NIGHTLY CODE REVIEW DIGEST",
    "schedule": "Every night at midnight",
    "description": "Review the day and summarize risky changes, Bitbucket PRs, or regressions.",
    "status": "ready",
    "tag": "BITBUCKET"
  },
  {
    "id": "hourly-health-check",
    "title": "HOURLY HEALTH CHECK",
    "schedule": "Every 60 minutes",
    "description": "Report runtime health, payment latency (<80ms), and anything that needs intervention.",
    "status": "running",
    "tag": "SRE"
  },
  {
    "id": "weekly-progress-report",
    "title": "WEEKLY PROGRESS REPORT",
    "schedule": "Every Monday at 8am",
    "description": "Roll up wins, unfinished work, and next steps for RFC CAB governance.",
    "status": "ready",
    "tag": "GOVERNANCE"
  },
  {
    "id": "continuous-monitor",
    "title": "CONTINUOUS SRE MONITOR",
    "schedule": "Every 15 minutes",
    "description": "Watch for transaction drift, silent failures, or anomalous timeouts.",
    "status": "active",
    "tag": "INCIDENT"
  }
];
