import SitePermission from "../models/sitePermission.js";
import Site from "../models/sites.js";

export const getSitesByUser = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "user_id is required" });
    }

    const sites = await SitePermission.findAll({
      where: { user_id },
      include: [
        {
          model: Site,
          attributes: ["site_id", "site_name"],
          where: { deleted: false },
        },
      ],
    });

    // Extract relevant fields
    const siteList = sites.map((item) => ({
      site_id: item.Site.site_id,
      site_name: item.Site.site_name,
    }));

    const grouped = siteList.reduce((acc, curr) => {
      if (!acc[curr.site_name]) {
        acc[curr.site_name] = {
          site_name: curr.site_name,
          site_ids: [],
        };
      }
      acc[curr.site_name].site_ids.push(curr.site_id);
      return acc;
    }, {});

    const groupedSites = Object.values(grouped);

    return res.json({
      user_id,
      site_count: groupedSites.length,
      sites: groupedSites,
    });
  } catch (error) {
    console.error("Error fetching sites:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
