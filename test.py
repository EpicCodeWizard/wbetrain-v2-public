# """
# id: string;
# name: string;
# type: "test" | "roleplay";
# cluster: string;
# questionIDs: string[];
# """

# import random
# import string
# import json

# def generate_id():
#     return ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))

# lol = json.loads(open("old_templates.json", "r").read())
# fin = []

# for k, v in lol.items():
#     temp = {}
#     temp["id"] = generate_id()
#     temp["name"] = k
#     temp["type"] = "test"
#     temp["cluster"] = k.split(" ")[0]
#     temp["questionIDs"] = v
#     fin.append(temp)

# lol = json.dumps(fin, indent=2)
# f = open("resources.json", "a+")
# f.seek(0)
# f.truncate(0)
# f.seek(0)
# f.write(lol)
# f.close()

import json

lol = json.loads(open("database/users.json", "r").read())
users = ["s180290@scusd.net", "araffetto@scusd.net", "s166878@scusd.net", "s166944@scusd.net", "s170227@scusd.net", "s167262@scusd.net", "s166845@scusd.net", "s178483@scusd.net", "s192055@scusd.net", "s175381@scusd.net", "s168135@scusd.net", "s184001@scusd.net", "s167641@scusd.net", "s175765@scusd.net", "s175019@scusd.net", "s172878@scusd.net", "s174643@scusd.net", "s167919@scusd.net", "s172486@scusd.net", "s171362@scusd.net", "s184194@scusd.net", "s227938@scusd.net", "s210959@scusd.net", "s166783@scusd.net", "s171171@scusd.net", "s176809@scusd.net", "s222062@scusd.net", "s226223@scusd.net", "s171441@scusd.net", "s227203@scusd.net", "s174910@scusd.net", "s167128@scusd.net", "s175386@scusd.net", "s175123@scusd.net", "s166800@scusd.net", "s166677@scusd.net", "s171067@scusd.net", "s175470@scusd.net", "s170173@scusd.net", "s167881@scusd.net", "s167489@scusd.net", "s166987@scusd.net", "s222296@scusd.net", "s171047@scusd.net", "s171818@scusd.net", "s174692@scusd.net", "s188541@scusd.net", "s166579@scusd.net", "s221463@scusd.net", "s224803@scusd.net", "s166664@scusd.net", "s171418@scusd.net", "s174641@scusd.net", "s175584@scusd.net", "s190470@scusd.net", "s175679@scusd.net", "s226487@scusd.net", "s177813@scusd.net", "s169054@scusd.net", "s170988@scusd.net", "s168774@scusd.net", "s175959@scusd.net", "s226113@scusd.net", "s174243@scusd.net", "s171116@scusd.net", "s171041@scusd.net", "s172051@scusd.net", "s175849@scusd.net", "s174854@scusd.net", "s170890@scusd.net", "s164711@scusd.net"]

for x in lol:
    if x["email"] not in users:
        print(x["email"])