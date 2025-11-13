import SitePermission from "../models/sitePermission.js";
import Site from "../models/sites.js";

export const getSitesByUser = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "user_id is required" });
    }

    // join site_permissions + site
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

    // Extract site info
    const siteList = sites.map((item) => ({
      site_id: item.Site.site_id,
      site_name: item.Site.site_name,
    }));

    const distinctSites = Array.from(
      new Map(siteList.map((obj) => [obj.site_id, obj])).values()
    );

    return res.json({
      user_id,
      site_count: distinctSites.length,
      sites: distinctSites,
    });
  } catch (error) {
    console.error("Error fetching sites:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
